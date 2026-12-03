import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  FormRecord,
  NonNullableFormBuilder,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Currency, Language, ProductDetails, ProductStatus, ProductType } from '@core/api/models';
import { ReferenceDataService } from '@core/reference-data.service';
import { EmptyState } from '@shared/empty-state/empty-state';
import { EntityForm } from '@shared/entity/entity-form/entity-form';
import { NumberField } from '@shared/form-fields/number-field/number-field';
import { SearchField } from '@shared/form-fields/search-field/search-field';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { TextareaField } from '@shared/form-fields/textarea-field/textarea-field';
import { EditorField } from '@shared/form-fields/editor-field/editor-field';
import { FormSection } from '@shared/form-section/form-section';
import { GalleryImage } from '@shared/image-upload/image-gallery';
import { ImageUpload } from '@shared/image-upload/image-upload';
import { defaultLanguageCode } from '@shared/language-texts-section/language-options';
import { LanguageTexts } from '@shared/language-texts-section/language-texts';
import { LanguageTextsSection } from '@shared/language-texts-section/language-texts-section';
import { of, startWith, switchMap } from 'rxjs';
import {
  IndividualTransferFields,
  IndividualTransferGroup,
} from '../individual-transfer-fields/individual-transfer-fields';
import { MeetingPointOption, ProductFormValue, toProductFormValue } from '../product-form-value';
import { INDIVIDUAL_TRANSFER, maxMeetingPoints, pricingTypeLabel } from '../product-types';
import { ProductsService } from '../products.service';

type LanguageTextsGroup = FormGroup<{
  name: FormControl<string>;
  shortDescription: FormControl<string>;
  seoDescription: FormControl<string>;
  description: FormControl<string | null>;
  plan: FormControl<string | null>;
  included: FormControl<string | null>;
  notIncluded: FormControl<string | null>;
  individualTransfer: IndividualTransferGroup;
}>;

type ProductTextsForm = FormGroup<{
  type: FormControl<ProductType | null>;
  texts: FormRecord<LanguageTextsGroup>;
}>;

type ProductMeetingPointsForm = FormGroup<{
  type: FormControl<ProductType | null>;
  meetingPoints: FormControl<MeetingPointOption[]>;
}>;

const NAME_MAX_LENGTH = 200;
const SHORT_DESCRIPTION_MAX_LENGTH = 200;
const SEO_DESCRIPTION_MAX_LENGTH = 160;
const ROUTE_LOCATION_MAX_LENGTH = 200;
const MIN_DURATION_MINUTES = 1;
const MAX_DURATION_MINUTES = 10080;
const NEW_PRODUCT_STATUS: ProductStatus = 'Draft';

const requiresBaseCurrency: ValidatorFn = () => ({ noBaseCurrency: true });

const setRequired = (field: FormControl<string>, required: boolean) => {
  const missing = required && field.value === '';
  if (missing !== field.hasError('required')) {
    field.setErrors(missing ? { required: true } : null);
  }
};

const requiresTextsInUsedLanguages =
  (defaultLanguageCode: string | undefined): ValidatorFn =>
  (control) => {
    const form = control as ProductTextsForm;
    const isIndividualTransfer = form.controls.type.value === INDIVIDUAL_TRANSFER;
    for (const [languageCode, texts] of Object.entries(form.controls.texts.controls)) {
      const {
        name,
        shortDescription,
        seoDescription,
        description,
        plan,
        included,
        notIncluded,
        individualTransfer,
      } = texts.controls;
      const typeFields = Object.values(individualTransfer.controls);
      const shownFields = [
        name,
        shortDescription,
        seoDescription,
        description,
        plan,
        included,
        notIncluded,
        ...(isIndividualTransfer ? typeFields : []),
      ];
      const used =
        languageCode === defaultLanguageCode || shownFields.some((field) => Boolean(field.value));
      for (const field of [name, seoDescription]) {
        setRequired(field, used);
      }
      for (const field of typeFields) {
        setRequired(field, used && isIndividualTransfer);
      }
    }
    return null;
  };

const limitsMeetingPoints =
  (maxFor: (type: ProductType | null) => number | null): ValidatorFn =>
  (control) => {
    const form = control as ProductMeetingPointsForm;
    const field = form.controls.meetingPoints;
    const max = maxFor(form.controls.type.value);
    const tooMany = max !== null && field.value.length > max;
    if (tooMany !== field.hasError('maxMeetingPoints')) {
      field.setErrors(tooMany ? { maxMeetingPoints: true } : null);
    }
    return null;
  };

@Component({
  selector: 'app-product-form',
  imports: [
    NumberField,
    SearchField,
    SelectField,
    TextField,
    TextareaField,
    EditorField,
    EntityForm,
    FormSection,
    ImageUpload,
    EmptyState,
    IndividualTransferFields,
    LanguageTexts,
    LanguageTextsSection,
  ],
  templateUrl: './product-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductForm {
  readonly product = input<ProductDetails>();
  readonly copyOf = input<ProductDetails>();
  readonly currencies = input<Currency[]>();
  readonly languages = input<Language[]>();

  private readonly formBuilder = inject(NonNullableFormBuilder);

  private readonly referenceDataService = inject(ReferenceDataService);
  protected readonly productTypes = this.referenceDataService.productTypes;
  protected readonly productStatuses = this.referenceDataService.productStatuses;
  protected readonly minDurationMinutes = MIN_DURATION_MINUTES;
  protected readonly form = computed(() => {
    const currencies = this.currencies();
    const languages = this.languages();
    return currencies && languages ? this.productForm(currencies, languages) : undefined;
  });
  protected readonly formValue = computed(() => {
    const product = this.product();
    return product ? toProductFormValue(product, this.defaultLanguageCode()) : undefined;
  });
  protected readonly copyValue = computed((): ProductFormValue | undefined => {
    const copyOf = this.copyOf();
    return copyOf
      ? { ...toProductFormValue(copyOf, this.defaultLanguageCode()), status: NEW_PRODUCT_STATUS }
      : undefined;
  });

  private readonly defaultLanguageCode = computed(() =>
    defaultLanguageCode(this.languages() ?? []),
  );

  private readonly type = toSignal(
    toObservable(this.form).pipe(
      switchMap((form) =>
        form ? form.controls.type.valueChanges.pipe(startWith(form.controls.type.value)) : of(null),
      ),
    ),
    { initialValue: null },
  );
  protected readonly isIndividualTransfer = computed(() => this.type() === INDIVIDUAL_TRANSFER);
  protected readonly pricesHeading = computed(() => {
    const label = pricingTypeLabel(
      this.productTypes(),
      this.referenceDataService.pricingTypes(),
      this.type(),
    );
    return label ? `Prices · ${label}` : 'Prices';
  });

  private readonly maxMeetingPoints = computed(() =>
    maxMeetingPoints(this.productTypes(), this.type()),
  );
  protected readonly meetingPointsMessages = computed(() => ({
    maxMeetingPoints: `Select at most ${this.maxMeetingPoints()} meeting point for this type.`,
  }));
  protected readonly meetingPointLabel = (meetingPoint: MeetingPointOption) => meetingPoint.name;

  private readonly productsService = inject(ProductsService);
  protected readonly imageWriter = this.productsService.imageWriter;
  protected readonly searchMeetingPoints = this.productsService.searchMeetingPoints;

  protected readonly priceLabel = (currency: Currency) =>
    `${currency.code} ${currency.symbol}${currency.isBase ? ' (base)' : ''}`;

  protected readonly calculatedPrices = computed(() =>
    Object.fromEntries(
      (this.product() ?? this.copyOf())?.prices
        .filter((price) => price.isCalculated)
        .map((price) => [price.currencyId, price.amount.toFixed(2)]) ?? [],
    ),
  );

  constructor() {
    effect(() => {
      const typeControl = this.form()?.controls.type;
      if (typeControl && this.product()) {
        typeControl.disable();
      }
    });
  }

  private productForm(currencies: Currency[], languages: Language[]) {
    const prices = this.formBuilder.record<FormControl<number | null>>(
      Object.fromEntries(
        currencies.map((currency) => [
          currency.id,
          this.formBuilder.control<number | null>(null, [
            ...(currency.isBase ? [Validators.required] : []),
            Validators.min(0),
          ]),
        ]),
      ),
      { validators: currencies.some((currency) => currency.isBase) ? [] : [requiresBaseCurrency] },
    );
    const texts = this.formBuilder.record<LanguageTextsGroup>(
      Object.fromEntries(languages.map((language) => [language.code, this.languageTextsGroup()])),
    );
    return this.formBuilder.group(
      {
        type: this.formBuilder.control<ProductType | null>(null, Validators.required),
        status: this.formBuilder.control<ProductStatus>(NEW_PRODUCT_STATUS, Validators.required),
        durationMinutes: this.formBuilder.control<number | null>(null, [
          Validators.min(MIN_DURATION_MINUTES),
          Validators.max(MAX_DURATION_MINUTES),
        ]),
        texts,
        meetingPoints: this.formBuilder.control<MeetingPointOption[]>([]),
        prices,
        images: this.formBuilder.control<readonly GalleryImage[]>([]),
      },
      {
        validators: [
          requiresTextsInUsedLanguages(defaultLanguageCode(languages)),
          limitsMeetingPoints((type) => maxMeetingPoints(this.productTypes(), type)),
        ],
      },
    );
  }

  private readonly languageTextsGroup = (): LanguageTextsGroup =>
    this.formBuilder.group({
      name: ['', [Validators.maxLength(NAME_MAX_LENGTH)]],
      shortDescription: ['', [Validators.maxLength(SHORT_DESCRIPTION_MAX_LENGTH)]],
      seoDescription: ['', [Validators.maxLength(SEO_DESCRIPTION_MAX_LENGTH)]],
      description: this.formBuilder.control<string | null>(''),
      plan: this.formBuilder.control<string | null>(''),
      included: this.formBuilder.control<string | null>(''),
      notIncluded: this.formBuilder.control<string | null>(''),
      individualTransfer: this.formBuilder.group({
        from: ['', [Validators.maxLength(ROUTE_LOCATION_MAX_LENGTH)]],
        to: ['', [Validators.maxLength(ROUTE_LOCATION_MAX_LENGTH)]],
      }),
    });
}

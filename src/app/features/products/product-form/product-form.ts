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
import {
  Currency,
  DayOfWeek,
  DayOfWeekOption,
  Language,
  ProductDetails,
  ProductStatus,
  ProductType,
} from '@core/api/models';
import { ReferenceDataService } from '@core/reference-data.service';
import { EmptyState } from '@shared/empty-state/empty-state';
import { EntityForm } from '@shared/entity/entity-form/entity-form';
import { NumberField } from '@shared/form-fields/number-field/number-field';
import { SearchField } from '@shared/form-fields/search-field/search-field';
import { SelectButtonField } from '@shared/form-fields/select-button-field/select-button-field';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { TextareaField } from '@shared/form-fields/textarea-field/textarea-field';
import { TimeField } from '@shared/form-fields/time-field/time-field';
import { EditorField } from '@shared/form-fields/editor-field/editor-field';
import { FormSection } from '@shared/form-section/form-section';
import { GalleryImage } from '@shared/image-upload/image-gallery';
import { ImageUpload } from '@shared/image-upload/image-upload';
import { defaultLanguageCode } from '@shared/language-texts-section/language-options';
import { LanguageTexts } from '@shared/language-texts-section/language-texts';
import { LanguageTextsSection } from '@shared/language-texts-section/language-texts-section';
import { of, pairwise, startWith, switchMap } from 'rxjs';
import { registerMvpScheduleActions } from '../mvp-schedule/mvp-schedule-actions';
import { registerMvpSchedule2Actions } from '../mvp-schedule-2/mvp-schedule-2-actions';
import { registerPlanActions } from '../plan-steps/plan-actions';
import {
  MeetingPointOption,
  ProductFormValue,
  VehicleOption,
  toProductFormValue,
} from '../product-form-value';
import { followSelectedDays } from '../product-departures';
import { maxMeetingPoints, pricingTypeLabel } from '../product-types';
import { ProductsService } from '../products.service';

type LanguageTextsGroup = FormGroup<{
  name: FormControl<string>;
  shortDescription: FormControl<string>;
  seoDescription: FormControl<string>;
  description: FormControl<string | null>;
  included: FormControl<string | null>;
  notIncluded: FormControl<string | null>;
  from: FormControl<string>;
  to: FormControl<string>;
}>;

type ProductTextsForm = FormGroup<{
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
    for (const [languageCode, texts] of Object.entries(form.controls.texts.controls)) {
      const {
        name,
        shortDescription,
        seoDescription,
        description,
        included,
        notIncluded,
        from,
        to,
      } = texts.controls;
      const shownFields = [
        name,
        shortDescription,
        seoDescription,
        description,
        included,
        notIncluded,
        from,
        to,
      ];
      const used =
        languageCode === defaultLanguageCode || shownFields.some((field) => Boolean(field.value));
      for (const field of [name, seoDescription, from, to]) {
        setRequired(field, used);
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
    SelectButtonField,
    SelectField,
    TextField,
    TextareaField,
    TimeField,
    EditorField,
    EntityForm,
    FormSection,
    ImageUpload,
    EmptyState,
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
  protected readonly daysOfWeek = this.referenceDataService.daysOfWeek;
  protected readonly minDurationMinutes = MIN_DURATION_MINUTES;
  protected readonly form = computed(() => {
    const currencies = this.currencies();
    const languages = this.languages();
    const daysOfWeek = this.daysOfWeek();
    return currencies && languages && daysOfWeek.length > 0
      ? this.productForm(currencies, languages, daysOfWeek)
      : undefined;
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
  private readonly availableDays = toSignal(
    toObservable(this.form).pipe(
      switchMap((form) =>
        form
          ? form.controls.availableDays.valueChanges.pipe(
              startWith(form.controls.availableDays.value),
            )
          : of([]),
      ),
    ),
    { initialValue: [] },
  );
  protected readonly selectedDays = computed(() =>
    this.daysOfWeek().filter((day) => this.availableDays().includes(day.value)),
  );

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
  protected readonly vehicleLabel = (vehicle: VehicleOption) => vehicle.name;
  protected readonly searchVehicles = this.productsService.searchVehicles;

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
    registerPlanActions(() => this.product()?.id);
    registerMvpScheduleActions(() => this.product()?.id);
    registerMvpSchedule2Actions(() => this.product()?.id);

    effect(() => {
      const typeControl = this.form()?.controls.type;
      if (typeControl && this.product()) {
        typeControl.disable();
      }
    });
  }

  private productForm(
    currencies: Currency[],
    languages: Language[],
    daysOfWeek: DayOfWeekOption[],
  ) {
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
    const availableDays = this.formBuilder.control<DayOfWeek[]>(
      daysOfWeek.map((day) => day.value),
      Validators.required,
    );
    const startTimes = this.formBuilder.record<FormControl<string | null>>(
      Object.fromEntries(
        daysOfWeek.map((day) => [day.value, this.formBuilder.control<string | null>(null)]),
      ),
    );
    availableDays.valueChanges
      .pipe(startWith(availableDays.value), pairwise())
      .subscribe(([previousDays, days]) =>
        startTimes.patchValue(followSelectedDays(previousDays, days, startTimes.getRawValue())),
      );
    return this.formBuilder.group(
      {
        type: this.formBuilder.control<ProductType | null>(null, Validators.required),
        status: this.formBuilder.control<ProductStatus>(NEW_PRODUCT_STATUS, Validators.required),
        durationMinutes: this.formBuilder.control<number | null>(null, [
          Validators.min(MIN_DURATION_MINUTES),
          Validators.max(MAX_DURATION_MINUTES),
        ]),
        availableDays,
        startTimes,
        texts,
        meetingPoints: this.formBuilder.control<MeetingPointOption[]>([]),
        vehicles: this.formBuilder.control<VehicleOption[]>([]),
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
      included: this.formBuilder.control<string | null>(''),
      notIncluded: this.formBuilder.control<string | null>(''),
      from: ['', [Validators.maxLength(ROUTE_LOCATION_MAX_LENGTH)]],
      to: ['', [Validators.maxLength(ROUTE_LOCATION_MAX_LENGTH)]],
    });
}

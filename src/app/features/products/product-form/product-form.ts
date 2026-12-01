import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Currency, Language, ProductDetails, ProductType } from '@core/api/models';
import { ReferenceDataService } from '@core/reference-data.service';
import { EmptyState } from '@shared/empty-state/empty-state';
import { EntityForm } from '@shared/entity/entity-form/entity-form';
import { NumberField } from '@shared/form-fields/number-field/number-field';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { TextareaField } from '@shared/form-fields/textarea-field/textarea-field';
import { FormSection } from '@shared/form-section/form-section';
import { GalleryImage } from '@shared/image-upload/image-gallery';
import { ImageUpload } from '@shared/image-upload/image-upload';
import { of, startWith, switchMap } from 'rxjs';
import { hasText, toProductFormValue } from '../product-form-value';
import { pricingTypeLabel, typeHasRoute } from '../product-types';
import { ProductsService } from '../products.service';

type RouteGroup = FormGroup<{
  from: FormControl<string>;
  to: FormControl<string>;
}>;

type TextsGroup = FormGroup<{
  name: FormControl<string>;
  shortDescription: FormControl<string>;
  seoDescription: FormControl<string>;
  route: RouteGroup;
}>;

const ROUTE_LOCATION_MAX_LENGTH = 200;

const requiresBaseCurrency: ValidatorFn = () => ({ noBaseCurrency: true });

const setRequired = (field: FormControl<string>, required: boolean) => {
  const missing = required && field.value === '';
  if (missing !== field.hasError('required')) {
    field.setErrors(missing ? { required: true } : null);
  }
};

const requiresNameAndSeoWhenTranslated: ValidatorFn = (control) => {
  const group = control as TextsGroup;
  const translated = hasText(group.getRawValue());
  for (const field of [group.controls.name, group.controls.seoDescription]) {
    setRequired(field, translated);
  }
  return null;
};

const requiresWholeRouteWhenStarted: ValidatorFn = (control) => {
  const group = control as RouteGroup;
  const started = Boolean(group.controls.from.value || group.controls.to.value);
  for (const field of [group.controls.from, group.controls.to]) {
    setRequired(field, started);
  }
  return null;
};

@Component({
  selector: 'app-product-form',
  imports: [
    NumberField,
    SelectField,
    TextField,
    TextareaField,
    EntityForm,
    FormSection,
    ImageUpload,
    EmptyState,
  ],
  templateUrl: './product-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductForm {
  readonly tabId = input<string>();
  readonly shown = input(true);
  readonly product = input<ProductDetails>();
  readonly copyOf = input<ProductDetails>();
  readonly currencies = input<Currency[]>();
  readonly languages = input<Language[]>();

  private readonly formBuilder = inject(NonNullableFormBuilder);

  private readonly referenceDataService = inject(ReferenceDataService);
  protected readonly productTypes = this.referenceDataService.productTypes;
  protected readonly form = computed(() => {
    const currencies = this.currencies();
    const languages = this.languages();
    return currencies && languages ? this.productForm(currencies, languages) : undefined;
  });
  protected readonly formValue = computed(() => {
    const product = this.product();
    return product ? toProductFormValue(product) : undefined;
  });
  protected readonly copyValue = computed(() => {
    const copyOf = this.copyOf();
    return copyOf ? toProductFormValue(copyOf) : undefined;
  });

  protected readonly languageOptions = computed(() =>
    (this.languages() ?? []).map((language) => ({
      label: `${language.code} · ${language.name}${language.isDefault ? ' (default)' : ''}`,
      value: language.id,
    })),
  );
  protected readonly textsLanguage = computed(() =>
    this.formBuilder.control(this.languages()?.find((language) => language.isDefault)?.id ?? ''),
  );
  private readonly textsLanguageId = toSignal(
    toObservable(this.textsLanguage).pipe(
      switchMap((control) => control.valueChanges.pipe(startWith(control.value))),
    ),
    { initialValue: '' },
  );
  protected readonly texts = computed(() => {
    const form = this.form();
    return form?.controls.translations.controls[this.textsLanguageId()] ?? form;
  });

  private readonly type = toSignal(
    toObservable(this.form).pipe(
      switchMap((form) =>
        form ? form.controls.type.valueChanges.pipe(startWith(form.controls.type.value)) : of(null),
      ),
    ),
    { initialValue: null },
  );
  protected readonly hasRoute = computed(() => typeHasRoute(this.productTypes(), this.type()));
  protected readonly pricesHeading = computed(() => {
    const label = pricingTypeLabel(
      this.productTypes(),
      this.referenceDataService.pricingTypes(),
      this.type(),
    );
    return label ? `Prices · ${label}` : 'Prices';
  });

  protected readonly imageWriter = inject(ProductsService).imageWriter;

  protected readonly priceLabel = (currency: Currency) =>
    `${currency.code} ${currency.symbol}${currency.isBase ? ' (base)' : ''}`;

  protected readonly calculatedPrices = computed(() =>
    Object.fromEntries(
      (this.product() ?? this.copyOf())?.prices
        .filter((price) => price.isCalculated)
        .map((price) => [price.currencyId, price.amount.toFixed(2)]) ?? [],
    ),
  );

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
    const translations = this.formBuilder.record<TextsGroup>(
      Object.fromEntries(
        languages
          .filter((language) => !language.isDefault)
          .map((language) => [language.id, this.translationGroup()]),
      ),
    );
    return this.formBuilder.group(
      {
        type: this.formBuilder.control<ProductType | null>(null, Validators.required),
        name: ['', [Validators.required, Validators.maxLength(200)]],
        shortDescription: ['', [Validators.maxLength(200)]],
        seoDescription: ['', [Validators.required, Validators.maxLength(160)]],
        route: this.routeGroup([]),
        prices,
        translations,
        images: this.formBuilder.control<readonly GalleryImage[]>([]),
      },
      { validators: [this.requiresRouteForRouteType] },
    );
  }

  private readonly requiresRouteForRouteType: ValidatorFn = (control) => {
    const form = control as FormGroup<{ type: FormControl<ProductType | null>; route: RouteGroup }>;
    const required = typeHasRoute(this.productTypes(), form.controls.type.value);
    for (const field of [form.controls.route.controls.from, form.controls.route.controls.to]) {
      setRequired(field, required);
    }
    return null;
  };

  private readonly routeGroup = (validators: ValidatorFn[]): RouteGroup =>
    this.formBuilder.group(
      {
        from: ['', [Validators.maxLength(ROUTE_LOCATION_MAX_LENGTH)]],
        to: ['', [Validators.maxLength(ROUTE_LOCATION_MAX_LENGTH)]],
      },
      { validators },
    );

  private readonly translationGroup = (): TextsGroup =>
    this.formBuilder.group(
      {
        name: ['', [Validators.maxLength(200)]],
        shortDescription: ['', [Validators.maxLength(200)]],
        seoDescription: ['', [Validators.maxLength(160)]],
        route: this.routeGroup([requiresWholeRouteWhenStarted]),
      },
      { validators: [requiresNameAndSeoWhenTranslated] },
    );
}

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
import { startWith, switchMap } from 'rxjs';
import { hasText, toProductFormValue } from '../product-form-value';
import { ProductsService } from '../products.service';

type TextsGroup = FormGroup<{
  name: FormControl<string>;
  shortDescription: FormControl<string>;
  seoDescription: FormControl<string>;
}>;

const requiresBaseCurrency: ValidatorFn = () => ({ noBaseCurrency: true });

const requiresNameAndSeoWhenTranslated: ValidatorFn = (control) => {
  const group = control as TextsGroup;
  const translated = hasText(group.getRawValue());
  for (const field of [group.controls.name, group.controls.seoDescription]) {
    const missing = translated && field.value === '';
    if (missing !== field.hasError('required')) {
      field.setErrors(missing ? { required: true } : null);
    }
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

  protected readonly productTypes = inject(ReferenceDataService).productTypes;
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
    return this.formBuilder.group({
      type: this.formBuilder.control<ProductType | null>(null, Validators.required),
      name: ['', [Validators.required, Validators.maxLength(200)]],
      shortDescription: ['', [Validators.maxLength(200)]],
      seoDescription: ['', [Validators.required, Validators.maxLength(160)]],
      prices,
      translations,
      images: this.formBuilder.control<readonly GalleryImage[]>([]),
    });
  }

  private readonly translationGroup = (): TextsGroup =>
    this.formBuilder.group(
      {
        name: ['', [Validators.maxLength(200)]],
        shortDescription: ['', [Validators.maxLength(200)]],
        seoDescription: ['', [Validators.maxLength(160)]],
      },
      { validators: [requiresNameAndSeoWhenTranslated] },
    );
}

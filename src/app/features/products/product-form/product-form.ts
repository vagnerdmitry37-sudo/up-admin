import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { FormControl, NonNullableFormBuilder, ValidatorFn, Validators } from '@angular/forms';
import { Currency, ProductDetails, ProductType } from '@core/api/models';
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
import { toProductFormValue } from '../product-form-value';
import { ProductsService } from '../products.service';

const requiresBaseCurrency: ValidatorFn = () => ({ noBaseCurrency: true });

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

  private readonly formBuilder = inject(NonNullableFormBuilder);

  protected readonly productTypes = inject(ReferenceDataService).productTypes;
  protected readonly form = computed(() => {
    const currencies = this.currencies();
    return currencies ? this.productForm(currencies) : undefined;
  });
  protected readonly formValue = computed(() => {
    const product = this.product();
    return product ? toProductFormValue(product) : undefined;
  });
  protected readonly copyValue = computed(() => {
    const copyOf = this.copyOf();
    return copyOf ? toProductFormValue(copyOf) : undefined;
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

  private productForm(currencies: Currency[]) {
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
    return this.formBuilder.group({
      type: this.formBuilder.control<ProductType | null>(null, Validators.required),
      name: ['', [Validators.required, Validators.maxLength(200)]],
      shortDescription: ['', [Validators.maxLength(200)]],
      seoDescription: ['', [Validators.required, Validators.maxLength(160)]],
      prices,
      images: this.formBuilder.control<readonly GalleryImage[]>([]),
    });
  }
}

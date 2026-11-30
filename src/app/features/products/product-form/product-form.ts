import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { CreateProductRequest, ProductDetails, ProductPrice, ProductType } from '@core/api/models';
import { currencyList } from '@core/currency-list';
import { ReferenceDataService } from '@core/reference-data.service';
import { EntityDraftPartDirective } from '@shared/entity/entity-drafts/entity-draft-part';
import { EntityDraftPart } from '@shared/entity/entity-drafts/entity-drafts';
import { EntityForm } from '@shared/entity/entity-form/entity-form';
import { PricesField } from '@shared/form-fields/prices-field/prices-field';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { TextareaField } from '@shared/form-fields/textarea-field/textarea-field';
import { FormSection } from '@shared/form-section/form-section';
import { ImageUpload, ImageWriter } from '@shared/image-upload/image-upload';
import { ProductsService } from '../products.service';

export type ProductFormValue = CreateProductRequest;

@Component({
  selector: 'app-product-form',
  imports: [
    PricesField,
    SelectField,
    TextField,
    TextareaField,
    EntityForm,
    FormSection,
    ImageUpload,
    EntityDraftPartDirective,
  ],
  templateUrl: './product-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductForm {
  readonly tabId = input<string>();
  readonly shown = input(true);
  readonly product = input<ProductDetails>();
  readonly copyOf = input<ProductDetails>();

  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly productsService = inject(ProductsService);
  private readonly imageUpload = viewChild.required(ImageUpload);

  protected readonly currencies = currencyList();
  protected readonly productTypes = inject(ReferenceDataService).productTypes;
  protected readonly form = this.formBuilder.group({
    type: this.formBuilder.control<ProductType | null>(null, Validators.required),
    name: ['', [Validators.required, Validators.maxLength(200)]],
    shortDescription: ['', [Validators.maxLength(200)]],
    seoDescription: ['', [Validators.required, Validators.maxLength(160)]],
    prices: this.formBuilder.control<ProductPrice[]>([], Validators.required),
  });

  protected readonly imageWriter: ImageWriter = {
    upload: (productId, files) => this.productsService.uploadImages(productId, files),
    delete: this.productsService.deleteImages,
    reorder: this.productsService.updateImageOrder,
  };

  protected readonly imagesPart: EntityDraftPart = {
    changed: computed(() => this.imageUpload().changed()),
    save: async (productId) => ({ images: await this.imageUpload().save(productId) }),
  };
}

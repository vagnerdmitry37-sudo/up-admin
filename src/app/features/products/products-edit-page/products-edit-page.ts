import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ProductDetails } from '@core/api/models';
import { EntityEditPage } from '@shared/entity/entity-edit-page/entity-edit-page';
import { toCreateProductRequest, toUpdateProductRequest } from '../product-form-value';
import { ProductForm } from '../product-form/product-form';
import { ProductsService } from '../products.service';

@Component({
  selector: 'app-products-edit-page',
  imports: [EntityEditPage, ProductForm],
  templateUrl: './products-edit-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsEditPage {
  readonly ids = input<string>();
  readonly copy = input<string>();

  protected readonly productsService = inject(ProductsService);
  protected readonly currencies = this.productsService.currencies();
  protected readonly toCreateProduct = toCreateProductRequest;
  protected readonly toUpdateProduct = toUpdateProductRequest;
  protected readonly productName = (product: ProductDetails) => product.name;
}

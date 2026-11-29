import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ProductDetails } from '@core/api/models';
import { EntityEditPage } from '@shared/entity/entity-edit-page/entity-edit-page';
import { ProductForm, ProductFormValue } from '../product-form/product-form';
import { ProductsService } from '../products.service';

@Component({
  selector: 'app-products-edit-page',
  imports: [EntityEditPage, ProductForm],
  templateUrl: './products-edit-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsEditPage {
  readonly ids = input<string>();

  private readonly productsService = inject(ProductsService);

  protected readonly loadProducts = this.productsService.get;
  protected readonly createProducts = (values: ProductFormValue[]) =>
    this.productsService
      .create(values)
      .then((products) => products.map((product): ProductDetails => ({ ...product, images: [] })));
  protected readonly updateProducts = this.productsService.update;
  protected readonly productName = (product: ProductDetails) => product.name;
}

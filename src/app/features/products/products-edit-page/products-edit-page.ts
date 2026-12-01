import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { EntityEditPage } from '@shared/entity/entity-edit-page/entity-edit-page';
import { ProductForm } from '../product-form/product-form';
import { ProductsService } from '../products.service';

@Component({
  selector: 'app-products-edit-page',
  imports: [EntityEditPage, ProductForm],
  templateUrl: './products-edit-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsEditPage {
  readonly id = input<string>();
  readonly copy = input<string>();

  protected readonly productsService = inject(ProductsService);
  protected readonly currencies = this.productsService.currencies();
  protected readonly languages = this.productsService.languages();
}

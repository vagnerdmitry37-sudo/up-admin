import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { ProductDetails } from '@core/api/models';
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
  readonly ids = input<string>();
  readonly copy = input<string>();

  protected readonly productsService = inject(ProductsService);
  protected readonly currencies = this.productsService.currencies();
  protected readonly languages = this.productsService.languages();
  private readonly defaultLanguageCode = computed(
    () => this.languages.value()?.items.find((language) => language.isDefault)?.code ?? '',
  );
  protected readonly productName = (product: ProductDetails) =>
    product.name[this.defaultLanguageCode()] ?? '';
}

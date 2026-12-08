import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Product, ProductPrice } from '@core/api/models';
import { TableColumn } from '@shared/data-table/data-table';
import { EntityList } from '@shared/entity/entity-list/entity-list';
import { ProductsService } from '../products.service';

@Component({
  selector: 'app-products-page',
  imports: [EntityList],
  templateUrl: './products-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsPage {
  protected readonly productsService = inject(ProductsService);

  formatPrices = (prices: ProductPrice[]) =>
    prices.map((price) => `${price.currencySymbol}${price.amount.toFixed(2)}`).join(' · ');

  protected readonly columns: TableColumn<Product>[] = [
    { header: 'Image', image: (product) => product.thumbnailUrl },
    { header: 'Name', value: (product) => product.name },
    { header: 'Type', value: (product) => product.type },
    { header: 'Status', value: (product) => product.status },
    { header: 'Prices', value: (product) => this.formatPrices(product.prices), align: 'end' },
  ];
}

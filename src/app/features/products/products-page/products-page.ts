import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Product } from '@core/api/models';
import { currencyList } from '@core/currency-list';
import { TableColumn } from '@shared/data-table/data-table';
import { EntityPage } from '@shared/entity/entity-page/entity-page';
import { formatPrices } from '../product-prices';
import { ProductsService } from '../products.service';

@Component({
  selector: 'app-products-page',
  imports: [EntityPage],
  templateUrl: './products-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsPage {
  protected readonly productsService = inject(ProductsService);
  private readonly currencies = currencyList();

  protected readonly columns: TableColumn<Product>[] = [
    { header: 'Name', value: (product) => product.name },
    { header: 'Type', value: (product) => product.type },
    {
      header: 'Prices',
      value: (product) => formatPrices(product.prices, this.currencies()),
      align: 'end',
    },
  ];
}

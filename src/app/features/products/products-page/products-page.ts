import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Product } from '@core/api/models';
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

  protected readonly columns: TableColumn<Product>[] = [
    { header: 'Image', image: (product) => product.thumbnailUrl },
    { header: 'Name', value: (product) => product.name },
    { header: 'Type', value: (product) => product.type },
    { header: 'Status', value: (product) => product.status },
    { header: 'Prices', value: (product) => formatPrices(product.prices), align: 'end' },
  ];
}

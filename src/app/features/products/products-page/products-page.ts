import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { Product, ProductPrice } from '@core/api/models';
import { ActionService } from '@shared/actions/action.service';
import { DataTable, TableColumn, TableRowMove } from '@shared/data-table/data-table';
import { lazyRows } from '@shared/data-table/lazy-rows';
import { EmptyState } from '@shared/empty-state/empty-state';
import { ProductsService } from '../products.service';
import { productStatusSeverity } from '../key-fields/product-statuses';

@Component({
  selector: 'app-products-page',
  imports: [DataTable, EmptyState],
  templateUrl: './products-page.html',
  styleUrl: './products-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsPage {
  private productsService = inject(ProductsService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  formatPrices = (prices: ProductPrice[]) =>
    prices.map((price) => `${price.currencySymbol}${price.amount.toFixed(2)}`).join(' · ');

  columns: TableColumn<Product>[] = [
    { header: 'Image', image: (product) => product.thumbnailUrl },
    { header: 'Name', value: (product) => product.name },
    { header: 'Type', value: (product) => product.type },
    {
      header: 'Status',
      value: (product) => product.status,
      badge: (product) => productStatusSeverity[product.status],
    },
    { header: 'Prices', value: (product) => this.formatPrices(product.prices), align: 'end' },
  ];

  selection = signal<Product[]>([]);
  rows = lazyRows<Product>(() => this.productsService.list);
  loading = this.rows.isLoading;

  private selectedIds = computed(() => this.selection().map((product) => product.id));
  private selectedId = computed(() =>
    this.selectedIds().length === 1 ? this.selectedIds()[0] : undefined,
  );
  private hasSelection = computed(() => this.selectedIds().length > 0);
  private hasOneSelected = computed(() => this.selectedId() !== undefined);
  private hasNoSelection = computed(() => this.selectedIds().length === 0);

  constructor() {
    inject(ActionService).register(() => ({
      create: { link: this.createLink, visible: this.hasNoSelection },
      copy: { run: this.copySelected, visible: this.hasOneSelected },
      edit: { link: this.editLink, visible: this.hasOneSelected },
      delete: {
        run: this.deleteSelected,
        visible: this.hasSelection,
      },
    }));
  }

  move = ({ row, target }: TableRowMove<Product>) =>
    this.productsService.move(row.id, target.id).catch(() => this.rows.reload());

  private editorLink = (queryParams: Params) =>
    this.router.createUrlTree(['details'], { relativeTo: this.route, queryParams });

  private createLink = () => this.editorLink({});

  private editLink = () => {
    const id = this.selectedId();
    return id ? this.editorLink({ id }) : null;
  };

  private copySelected = async () => {
    const id = this.selectedId();
    if (!id) return;
    await this.productsService.copy(id);
    this.selection.set([]);
    this.rows.reload();
  };

  private deleteSelected = async () => {
    const ids = this.selectedIds();
    if (ids.length === 0) return;
    await this.productsService.delete(ids);
    this.selection.set([]);
    this.rows.reload();
  };
}

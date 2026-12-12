import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { Product, ProductPrice } from '@core/api/models';
import { TranslocoPipe } from '@jsverse/transloco';
import { injectLocalize } from '@core/interface-language/localize';
import { ReferenceDataService } from '@core/reference-data.service';
import { ActionService } from '@shared/actions/action.service';
import { DataTable, TableColumn, TableRowMove } from '@shared/data-table/data-table';
import { lazyRows } from '@shared/data-table/lazy-rows';
import { EmptyState } from '@shared/empty-state/empty-state';
import { ProductsService } from '../products.service';
import { productStatusSeverity } from '../product-statuses';

@Component({
  selector: 'app-products-page',
  imports: [TranslocoPipe, DataTable, EmptyState],
  templateUrl: './products-page.html',
  styleUrl: './products-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsPage {
  private productsService = inject(ProductsService);
  private referenceDataService = inject(ReferenceDataService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  private localize = injectLocalize();

  formatBasePrice = (prices: ProductPrice[]) => {
    const basePrice = prices.find((price) => price.isBase);
    return basePrice ? this.localize.money(basePrice.amount, basePrice.currencyCode) : '';
  };

  columns: TableColumn<Product>[] = [
    { header: 'fields.image', image: (product) => product.thumbnailUrl },
    { header: 'fields.name', value: (product) => product.name },
    {
      header: 'fields.type',
      value: (product) => this.referenceDataService.productTypeLabel(product.type),
    },
    {
      header: 'fields.status',
      value: (product) => this.referenceDataService.productStatusLabel(product.status),
      badge: (product) => productStatusSeverity[product.status],
    },
    {
      header: 'fields.basePrice',
      value: (product) => this.formatBasePrice(product.prices),
      align: 'end',
    },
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

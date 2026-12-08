import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { Product, ProductPrice } from '@core/api/models';
import { RequestTracker } from '@core/request-tracker/request-tracker';
import { ActionService } from '@shared/actions/action.service';
import { DataTable, TableColumn, TableRowMove } from '@shared/data-table/data-table';
import { lazyRows } from '@shared/data-table/lazy-rows';
import { EmptyState } from '@shared/empty-state/empty-state';
import { ProductsService } from '../products.service';

@Component({
  selector: 'app-products-page',
  imports: [DataTable, EmptyState],
  templateUrl: './products-page.html',
  styleUrl: './products-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsPage {
  private productsService = inject(ProductsService);
  private requestTracker = inject(RequestTracker);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  formatPrices = (prices: ProductPrice[]) =>
    prices.map((price) => `${price.currencySymbol}${price.amount.toFixed(2)}`).join(' · ');

  columns: TableColumn<Product>[] = [
    { header: 'Image', image: (product) => product.thumbnailUrl },
    { header: 'Name', value: (product) => product.name },
    { header: 'Type', value: (product) => product.type },
    { header: 'Status', value: (product) => product.status },
    { header: 'Prices', value: (product) => this.formatPrices(product.prices), align: 'end' },
  ];

  selection = signal<Product | undefined>(undefined);
  rows = lazyRows<Product>(() => this.productsService.api.list);
  loading = computed(() => this.requestTracker.track('product', 'list')().loading);

  private selectedId = computed(() => this.selection()?.id);
  private hasSelection = computed(() => Boolean(this.selectedId()));

  constructor() {
    inject(ActionService).register(() => ({
      create: { link: this.createOrCopyLink },
      edit: { link: this.editLink, visible: this.hasSelection },
      delete: {
        run: this.deleteSelected,
        request: { entity: 'product', operation: 'delete' },
        visible: this.hasSelection,
      },
    }));
  }

  async move({ row, target }: TableRowMove<Product>) {
    try {
      await this.productsService.api.move(row.id, target.id);
    } finally {
      if (this.requestTracker.track('product', 'reorder')().error) {
        this.rows.reload();
      }
    }
  }

  private editorLink = (queryParams: Params) =>
    this.router.createUrlTree(['editor'], { relativeTo: this.route, queryParams });

  private createOrCopyLink = () => {
    const id = this.selectedId();
    return this.editorLink(id ? { copy: id } : {});
  };

  private editLink = () => {
    const productId = this.selectedId();
    return productId ? this.editorLink({ productId }) : null;
  };

  private deleteSelected = async () => {
    const id = this.selectedId();
    if (!id) {
      return;
    }
    await this.productsService.api.delete([id]);
    this.selection.set(undefined);
    this.rows.reload();
  };
}

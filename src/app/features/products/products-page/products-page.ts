import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { Product, ProductPrice } from '@core/api/models';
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
  rows = lazyRows<Product>(() => this.productsService.list);
  loading = this.rows.isLoading;

  private selectedId = computed(() => this.selection()?.id);
  private hasSelection = computed(() => Boolean(this.selectedId()));

  constructor() {
    inject(ActionService).register(() => ({
      create: this.hasSelection() ? { run: this.copySelected } : { link: this.createLink },
      edit: { link: this.editLink, visible: this.hasSelection },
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
    this.selection.set(undefined);
    this.rows.reload();
  };

  private deleteSelected = async () => {
    const id = this.selectedId();
    if (!id) return;
    await this.productsService.delete(id);
    this.selection.set(undefined);
    this.rows.reload();
  };
}

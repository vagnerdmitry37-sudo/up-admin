import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { Order } from '@core/api/models';
import { TranslocoPipe } from '@jsverse/transloco';
import { injectLocalize } from '@core/interface-language/localize';
import { ReferenceDataService } from '@core/reference-data.service';
import { ActionService } from '@shared/actions/action.service';
import { DataTable, TableColumn, TableRowMove } from '@shared/data-table/data-table';
import { lazyRows } from '@shared/data-table/lazy-rows';
import { EmptyState } from '@shared/empty-state/empty-state';
import { OrdersService } from '../orders.service';

@Component({
  selector: 'app-orders-page',
  imports: [TranslocoPipe, DataTable, EmptyState],
  templateUrl: './orders-page.html',
  styleUrl: './orders-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdersPage {
  private localize = injectLocalize();
  private ordersService = inject(OrdersService);
  private referenceDataService = inject(ReferenceDataService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  columns: TableColumn<Order>[] = [
    { header: 'fields.number', value: (order) => order.number },
    { header: 'fields.created', value: (order) => this.localize.dateTime(order.createdAt) },
    {
      header: 'fields.status',
      value: (order) => this.referenceDataService.orderStatusLabel(order.status),
    },
    { header: 'fields.total', value: (order) => order.totalPrice, align: 'end' },
  ];

  selection = signal<Order[]>([]);
  rows = lazyRows<Order>(() => this.ordersService.list);
  loading = this.rows.isLoading;

  private selectedIds = computed(() => this.selection().map((order) => order.id));
  private selectedId = computed(() =>
    this.selectedIds().length === 1 ? this.selectedIds()[0] : undefined,
  );
  private hasSelection = computed(() => this.selectedIds().length > 0);
  private hasOneSelected = computed(() => this.selectedId() !== undefined);
  private hasNoSelection = computed(() => this.selectedIds().length === 0);

  constructor() {
    inject(ActionService).register(() => ({
      create: { link: this.createLink, visible: this.hasNoSelection },
      edit: { link: this.editLink, visible: this.hasOneSelected },
      delete: { run: this.deleteSelected, visible: this.hasSelection },
    }));
  }

  move = ({ row, target }: TableRowMove<Order>) =>
    this.ordersService.move(row.id, target.id).catch(() => this.rows.reload());

  private editorLink = (queryParams: Params) =>
    this.router.createUrlTree(['editor'], { relativeTo: this.route, queryParams });

  private createLink = () => this.editorLink({});

  private editLink = () => {
    const id = this.selectedId();
    return id ? this.editorLink({ id }) : null;
  };

  private deleteSelected = async () => {
    const ids = this.selectedIds();
    if (ids.length === 0) return;
    await this.ordersService.delete(ids);
    this.selection.set([]);
    this.rows.reload();
  };
}

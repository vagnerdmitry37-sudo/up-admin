import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { Customer } from '@core/api/models';
import { TranslocoPipe } from '@jsverse/transloco';
import { injectLocalize } from '@core/interface-language/localize';
import { ActionService } from '@shared/actions/action.service';
import { DataTable, TableColumn, TableRowMove } from '@shared/data-table/data-table';
import { lazyRows } from '@shared/data-table/lazy-rows';
import { EmptyState } from '@shared/empty-state/empty-state';
import { CustomersService } from '../customers.service';

@Component({
  selector: 'app-customers-page',
  imports: [TranslocoPipe, DataTable, EmptyState],
  templateUrl: './customers-page.html',
  styleUrl: './customers-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomersPage {
  private localize = injectLocalize();
  private customersService = inject(CustomersService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  columns: TableColumn<Customer>[] = [
    { header: 'fields.personName', value: (customer) => customer.name },
    { header: 'fields.email', value: (customer) => customer.email },
    { header: 'fields.phone', value: (customer) => customer.phone },
    { header: 'fields.created', value: (customer) => this.localize.dateTime(customer.createdAt) },
  ];

  selection = signal<Customer[]>([]);
  rows = lazyRows<Customer>(() => this.customersService.list);
  loading = this.rows.isLoading;

  private selectedIds = computed(() => this.selection().map((customer) => customer.id));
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

  move = ({ row, target }: TableRowMove<Customer>) =>
    this.customersService.move(row.id, target.id).catch(() => this.rows.reload());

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
    await this.customersService.delete(ids);
    this.selection.set([]);
    this.rows.reload();
  };
}

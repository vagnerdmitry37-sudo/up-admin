import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { EntityListApi } from '@core/entity-api';
import { RequestTracker } from '@core/request-tracker/request-tracker';
import { EntityName } from '@core/request-tracker/tracked-request';
import { DataTable, TableColumn, TableRowMove } from '@shared/data-table/data-table';
import { lazyRows } from '@shared/data-table/lazy-rows';
import { EmptyState } from '@shared/empty-state/empty-state';

@Component({
  selector: 'app-entity-list',
  imports: [EmptyState, DataTable],
  templateUrl: './entity-list.html',
  styleUrl: './entity-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EntityList<T extends { id: string }> {
  private readonly requestTracker = inject(RequestTracker);

  readonly api = input.required<EntityListApi<T>>();
  readonly columns = input.required<TableColumn<T>[]>();
  readonly entity = input.required<EntityName>();
  readonly selection = model<T | undefined>();

  protected readonly lazyRows = lazyRows<T>(() => this.api().list);
  protected readonly loading = computed(
    () => this.requestTracker.track(this.entity(), 'list')().loading,
  );

  readonly reload = () => this.lazyRows.reload();

  protected async move({ row, target }: TableRowMove<T>) {
    try {
      await this.api().move(row.id, target.id);
    } finally {
      if (this.requestTracker.track(this.entity(), 'reorder')().error) {
        this.lazyRows.reload();
      }
    }
  }
}

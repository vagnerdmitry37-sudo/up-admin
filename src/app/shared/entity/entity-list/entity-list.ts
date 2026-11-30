import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { EntityListApi } from '@core/entity-api';
import { RequestTracker } from '@core/request-tracker/request-tracker';
import { EntityName } from '@core/request-tracker/tracked-request';
import { TableColumn } from '@shared/data-table/data-table';
import { lazyRows } from '@shared/data-table/lazy-rows';
import { EmptyState } from '@shared/empty-state/empty-state';
import { EntityTable } from '../entity-table/entity-table';

@Component({
  selector: 'app-entity-list',
  imports: [EmptyState, EntityTable],
  templateUrl: './entity-list.html',
  styleUrl: './entity-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EntityList<T extends { id: string }> {
  private readonly requestTracker = inject(RequestTracker);

  readonly api = input.required<EntityListApi<T>>();
  readonly columns = input.required<TableColumn<T>[]>();
  readonly entity = input.required<EntityName>();
  readonly selection = model<T[]>([]);

  protected readonly lazyRows = lazyRows<T>(() => this.api().list);
  protected readonly loading = computed(
    () => this.requestTracker.track(this.entity(), 'list')().loading,
  );

  protected readonly entityPlural = computed(() => {
    const entity = this.entity();
    return entity.endsWith('y') ? `${entity.slice(0, -1)}ies` : `${entity}s`;
  });

  readonly reload = () => this.lazyRows.reload();
}

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { Params } from '@angular/router';
import { EntityListApi } from '@core/entity-api';
import { RequestTracker } from '@core/request-tracker/request-tracker';
import { EntityName } from '@core/request-tracker/tracked-request';
import { injectRouteEntity } from '@core/route-entity';
import { DataTable, TableColumn, TableRowMove } from '@shared/data-table/data-table';
import { lazyRows } from '@shared/data-table/lazy-rows';
import { EmptyState } from '@shared/empty-state/empty-state';
import { EditorLink, registerEntityListActions } from './entity-list-actions';

@Component({
  selector: 'app-entity-list',
  imports: [EmptyState, DataTable],
  templateUrl: './entity-list.html',
  styleUrl: './entity-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EntityList<T extends { id: string }> {
  private requestTracker = inject(RequestTracker);

  api = input.required<EntityListApi<T>>();
  columns = input.required<TableColumn<T>[]>();
  entity = input<EntityName>(injectRouteEntity());
  editorQueryParams = input<Params>({});
  editorLink = input<EditorLink>();
  canOpenEditor = input(true);

  selection = model<T | undefined>();
  deleted = output<void>();

  lazyRows = lazyRows<T>(() => this.api().list);
  loading = computed(() => this.requestTracker.track(this.entity(), 'list')().loading);

  constructor() {
    registerEntityListActions({
      entityName: this.entity,
      selectedId: () => this.selection()?.id,
      editorQueryParams: this.editorQueryParams,
      editorLink: this.editorLink,
      canOpenEditor: this.canOpenEditor,
      deleteEntities: () => this.api().delete,
      afterDelete: () => {
        this.selection.set(undefined);
        this.lazyRows.reload();
        this.deleted.emit();
      },
    });
  }

  async move({ row, target }: TableRowMove<T>) {
    try {
      await this.api().move(row.id, target.id);
    } finally {
      if (this.requestTracker.track(this.entity(), 'reorder')().error) {
        this.lazyRows.reload();
      }
    }
  }
}

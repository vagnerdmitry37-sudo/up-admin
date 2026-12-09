import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { Params } from '@angular/router';
import { EntityListApi } from '@core/entity-api';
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
  api = input.required<EntityListApi<T>>();
  columns = input.required<TableColumn<T>[]>();
  editorQueryParams = input<Params>({});
  editorLink = input<EditorLink>();
  editorIdParam = input('id');
  canOpenEditor = input(true);

  selection = model<T | undefined>();
  deleted = output<void>();

  lazyRows = lazyRows<T>(() => this.api().list);
  loading = this.lazyRows.isLoading;

  constructor() {
    registerEntityListActions({
      selectedId: () => this.selection()?.id,
      editorQueryParams: this.editorQueryParams,
      editorLink: this.editorLink,
      editorIdParam: this.editorIdParam,
      canOpenEditor: this.canOpenEditor,
      deleteEntities: () => this.api().delete,
      afterDelete: () => {
        this.selection.set(undefined);
        this.lazyRows.reload();
        this.deleted.emit();
      },
    });
  }

  move = ({ row, target }: TableRowMove<T>) =>
    this.api()
      .move(row.id, target.id)
      .catch(() => this.lazyRows.reload());
}

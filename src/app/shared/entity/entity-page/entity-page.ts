import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { EntityListApi } from '@core/entity-api';
import { injectRouteEntity } from '@core/route-entity';
import { TableColumn } from '@shared/data-table/data-table';
import { EntityList } from '../entity-list/entity-list';
import { registerEntityPageActions } from './entity-page-actions';

@Component({
  selector: 'app-entity-page',
  imports: [EntityList],
  templateUrl: './entity-page.html',
  styleUrl: './entity-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EntityPage<T extends { id: string }> {
  protected readonly entityName = injectRouteEntity();

  readonly api = input.required<EntityListApi<T>>();
  readonly columns = input.required<TableColumn<T>[]>();
  readonly editorQueryParams = input<Record<string, string>>({});

  readonly selection = model<T | undefined>();
  readonly deleted = output<void>();
  private readonly entityList = viewChild.required(EntityList);
  protected readonly selectedId = computed(() => this.selection()?.id);

  constructor() {
    registerEntityPageActions({
      entityName: this.entityName,
      selectedId: this.selectedId,
      editorQueryParams: this.editorQueryParams,
      deleteEntities: () => this.api().delete,
      afterDelete: () => {
        this.selection.set(undefined);
        this.entityList().reload();
        this.deleted.emit();
      },
    });
  }

  readonly reload = () => this.entityList().reload();
}

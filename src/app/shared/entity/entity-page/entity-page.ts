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

  readonly selection = model<T[]>([]);
  readonly deleted = output<void>();
  private readonly entityList = viewChild.required(EntityList);
  protected readonly selectedIds = computed(() => this.selection().map(({ id }) => id));

  constructor() {
    registerEntityPageActions({
      entityName: this.entityName,
      selectedIds: this.selectedIds,
      deleteEntities: () => this.api().delete,
      afterDelete: () => {
        this.selection.set([]);
        this.entityList().reload();
        this.deleted.emit();
      },
    });
  }

  readonly reload = () => this.entityList().reload();
}

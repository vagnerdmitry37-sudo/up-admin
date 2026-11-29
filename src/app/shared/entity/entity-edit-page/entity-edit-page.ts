import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  TemplateRef,
  contentChild,
  inject,
  input,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EntityEditApi } from '@core/entity-api';
import { injectRouteEntity } from '@core/route-entity';
import { parseRouteIds } from '@shared/route-ids/route-ids';
import { EntityDrafts } from '../entity-drafts/entity-drafts';
import { entityTabModel } from '../entity-tabs/entity-tab-model';
import { EntityTabContext, EntityTabs } from '../entity-tabs/entity-tabs';
import { EntityUpdate, registerEntityEditPageActions } from './entity-edit-page-actions';

const asRequest = <R>(value: unknown) => value as R;

@Component({
  selector: 'app-entity-edit-page',
  imports: [EntityTabs],
  templateUrl: './entity-edit-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [EntityDrafts],
})
export class EntityEditPage<T extends { id: string }, C, U, V> implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly entityName = injectRouteEntity();

  readonly ids = input<string>();
  readonly copy = input<string>();
  readonly api = input.required<EntityEditApi<T, C, U>>();
  readonly label = input.required<(entity: T) => string>();
  readonly toCreate = input<(value: V) => C>(asRequest);
  readonly toUpdate = input<(value: EntityUpdate<V>) => U>(asRequest);

  protected readonly entityTemplate =
    contentChild.required<TemplateRef<EntityTabContext<T>>>(TemplateRef);
  protected readonly tabModel = entityTabModel<T>({
    entityName: () => this.entityName,
    entityLabel: (entity) => this.label()(entity),
  });

  constructor() {
    registerEntityEditPageActions<T, V>({
      entityName: this.entityName,
      tabModel: this.tabModel,
      create: (values) => this.api().create(values.map(this.toCreate())),
      update: (values) => this.api().update(values.map(this.toUpdate())),
    });
  }

  ngOnInit() {
    const ids = this.ids();
    const copy = this.copy();
    if (!ids && !copy) {
      this.tabModel.addNew();
      return;
    }
    if (ids) {
      this.load(ids, this.tabModel.addExisting);
    }
    if (copy) {
      this.load(copy, this.tabModel.addCopies);
    }
  }

  private readonly load = (ids: string, add: (entities: readonly T[]) => void) =>
    this.api().get(parseRouteIds(ids)).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(add);
}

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
import { injectRouteEntity } from '@core/route-entity';
import { parseRouteIds } from '@shared/route-ids/route-ids';
import { Observable } from 'rxjs';
import { EntityDrafts } from '../entity-drafts/entity-drafts';
import { EntityPatch, entityTabModel } from '../entity-tabs/entity-tab-model';
import { EntityTabContext, EntityTabs } from '../entity-tabs/entity-tabs';
import { EntityUpdate, registerEntityEditPageActions } from './entity-edit-page-actions';

@Component({
  selector: 'app-entity-edit-page',
  imports: [EntityTabs],
  templateUrl: './entity-edit-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [EntityDrafts],
})
export class EntityEditPage<T extends { id: string }, V> implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly entityName = injectRouteEntity();

  readonly ids = input<string>();
  readonly load = input.required<(ids: string[]) => Observable<T[]>>();
  readonly label = input.required<(entity: T) => string>();
  readonly create = input.required<(values: V[]) => Promise<readonly T[]>>();
  readonly update =
    input.required<(values: EntityUpdate<V>[]) => Promise<readonly EntityPatch<T>[]>>();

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
      create: this.create,
      update: this.update,
    });
  }

  ngOnInit() {
    const ids = this.ids();
    if (!ids) {
      this.tabModel.addNew();
      return;
    }
    this.load()(parseRouteIds(ids))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((entities) => this.tabModel.addExisting(entities));
  }
}

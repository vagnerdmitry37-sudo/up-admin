import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  TemplateRef,
  contentChild,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EntityEditApi } from '@core/entity-api';
import { injectRouteEntity } from '@core/route-entity';
import { EntityDrafts } from '../entity-drafts/entity-drafts';
import { registerEntityEditPageActions } from './entity-edit-page-actions';

export interface EntityEditContext<T> {
  $implicit: T | undefined;
  copyOf: T | undefined;
}

@Component({
  selector: 'app-entity-edit-page',
  imports: [NgTemplateOutlet],
  templateUrl: './entity-edit-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [EntityDrafts],
})
export class EntityEditPage<T extends { id: string }, C, U> implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly entityName = injectRouteEntity();

  readonly id = input<string>();
  readonly copy = input<string>();
  readonly api = input.required<EntityEditApi<T, C, U>>();

  protected readonly entityTemplate =
    contentChild.required<TemplateRef<EntityEditContext<T>>>(TemplateRef);
  protected readonly context = signal<EntityEditContext<T> | undefined>(undefined);

  constructor() {
    registerEntityEditPageActions<T>({
      entityName: this.entityName,
      entity: () => this.context()?.$implicit,
      create: (values) => this.api().create(values as C[]),
      update: (values) => this.api().update(values as U[]),
      showSaved: (entity) => this.context.set({ $implicit: entity, copyOf: undefined }),
    });
  }

  ngOnInit() {
    const id = this.id();
    const copy = this.copy();
    if (id) {
      this.load(id, (entity) => ({ $implicit: entity, copyOf: undefined }));
    } else if (copy) {
      this.load(copy, (entity) => ({ $implicit: undefined, copyOf: entity }));
    } else {
      this.context.set({ $implicit: undefined, copyOf: undefined });
    }
  }

  private readonly load = (id: string, contextOf: (entity: T) => EntityEditContext<T>) =>
    this.api()
      .get([id])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([entity]) => {
        if (entity) {
          this.context.set(contextOf(entity));
        }
      });
}

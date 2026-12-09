import { inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EntityUpdate } from '@core/entity-api';
import { ActionService } from '@shared/actions/action.service';
import { EntityDrafts } from '../entity-drafts/entity-drafts';

export interface EntityEditPageActionsOptions<T extends { id: string }> {
  readonly entity: () => T | undefined;
  readonly create: (values: object[]) => Promise<readonly T[]>;
  readonly update: (values: EntityUpdate<object>[]) => Promise<readonly T[]>;
  readonly showSaved: (entity: T) => void;
  readonly idParam: () => string;
}

export function registerEntityEditPageActions<T extends { id: string }>(
  page: EntityEditPageActionsOptions<T>,
): void {
  const router = inject(Router);
  const route = inject(ActivatedRoute);
  const entityDrafts = inject(EntityDrafts);

  const save = async () => {
    const value = entityDrafts.value();
    if (!value) {
      return;
    }
    const id = page.entity()?.id;
    const [saved] = id ? await page.update([{ ...value, id }]) : await page.create([value]);
    if (!saved) {
      return;
    }
    page.showSaved(saved);
    await router.navigate([], {
      relativeTo: route,
      queryParams: { [page.idParam()]: saved.id, copy: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  };

  inject(ActionService).register(() => ({
    save: {
      run: save,
      visible: entityDrafts.canSave,
    },
  }));
}

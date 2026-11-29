import { computed, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EntityName } from '@core/request-tracker/tracked-request';
import { ActionService } from '@shared/actions/action.service';
import { joinRouteIds } from '@shared/route-ids/route-ids';

export interface EntityPageActionsOptions {
  readonly entityName: EntityName;
  readonly selectedIds: () => string[];
  readonly deleteEntities: () => (ids: string[]) => Promise<void>;
  readonly afterDelete: () => void;
}

export function registerEntityPageActions(page: EntityPageActionsOptions): void {
  const router = inject(Router);
  const route = inject(ActivatedRoute);
  const nothingSelected = computed(() => page.selectedIds().length === 0);

  const openEditor = (queryParams?: Record<string, string>) =>
    router.navigate(['editor'], { relativeTo: route, queryParams });

  const createOrCopy = () => {
    const ids = page.selectedIds();
    return openEditor(ids.length > 0 ? { copy: joinRouteIds(ids) } : undefined);
  };

  const deleteSelected = async () => {
    const ids = page.selectedIds();
    if (ids.length > 0) {
      await page.deleteEntities()(ids);
      page.afterDelete();
    }
  };

  inject(ActionService).register(() => ({
    create: { run: createOrCopy },
    edit: {
      run: () => openEditor({ ids: joinRouteIds(page.selectedIds()) }),
      disabled: nothingSelected,
    },
    delete: {
      run: deleteSelected,
      disabled: nothingSelected,
      request: { entity: page.entityName, operation: 'delete' },
    },
  }));
}

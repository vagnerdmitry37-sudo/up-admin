import { computed, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EntityName } from '@core/request-tracker/tracked-request';
import { ActionService } from '@shared/actions/action.service';

export interface EntityPageActionsOptions {
  readonly entityName: EntityName;
  readonly selectedId: () => string | undefined;
  readonly deleteEntities: () => (ids: string[]) => Promise<void>;
  readonly afterDelete: () => void;
}

export function registerEntityPageActions(page: EntityPageActionsOptions): void {
  const router = inject(Router);
  const route = inject(ActivatedRoute);
  const nothingSelected = computed(() => !page.selectedId());

  const openEditor = (queryParams?: Record<string, string>) =>
    router.navigate(['editor'], { relativeTo: route, queryParams });

  const createOrCopy = () => {
    const id = page.selectedId();
    return openEditor(id ? { copy: id } : undefined);
  };

  const editSelected = () => {
    const id = page.selectedId();
    return id ? openEditor({ id }) : undefined;
  };

  const deleteSelected = async () => {
    const id = page.selectedId();
    if (id) {
      await page.deleteEntities()([id]);
      page.afterDelete();
    }
  };

  inject(ActionService).register(() => ({
    create: { run: createOrCopy },
    edit: { run: editSelected, disabled: nothingSelected },
    delete: {
      run: deleteSelected,
      disabled: nothingSelected,
      request: { entity: page.entityName, operation: 'delete' },
    },
  }));
}

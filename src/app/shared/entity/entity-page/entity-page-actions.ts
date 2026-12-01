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

  const editorLink = (queryParams?: Record<string, string>) =>
    router.createUrlTree(['editor'], { relativeTo: route, queryParams });

  const createOrCopyLink = () => {
    const id = page.selectedId();
    return editorLink(id ? { copy: id } : undefined);
  };

  const editSelectedLink = () => {
    const id = page.selectedId();
    return id ? editorLink({ id }) : null;
  };

  const deleteSelected = async () => {
    const id = page.selectedId();
    if (id) {
      await page.deleteEntities()([id]);
      page.afterDelete();
    }
  };

  inject(ActionService).register(() => ({
    create: { link: createOrCopyLink },
    edit: { link: editSelectedLink, disabled: nothingSelected },
    delete: {
      run: deleteSelected,
      disabled: nothingSelected,
      request: { entity: page.entityName, operation: 'delete' },
    },
  }));
}

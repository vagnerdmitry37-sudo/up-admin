import { computed, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EntityName } from '@core/request-tracker/tracked-request';
import { ActionService } from '@shared/actions/action.service';

export interface EntityPageActionsOptions {
  readonly entityName: EntityName;
  readonly selectedId: () => string | undefined;
  readonly editorQueryParams: () => Record<string, string>;
  readonly deleteEntities: () => (ids: string[]) => Promise<void>;
  readonly afterDelete: () => void;
}

export function registerEntityPageActions(page: EntityPageActionsOptions): void {
  const router = inject(Router);
  const route = inject(ActivatedRoute);
  const hasSelection = computed(() => Boolean(page.selectedId()));

  const editorLink = (queryParams?: Record<string, string>) =>
    router.createUrlTree(['editor'], {
      relativeTo: route,
      queryParams: { ...page.editorQueryParams(), ...queryParams },
    });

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
    edit: { link: editSelectedLink, visible: hasSelection },
    delete: {
      run: deleteSelected,
      request: { entity: page.entityName, operation: 'delete' },
      visible: hasSelection,
    },
  }));
}

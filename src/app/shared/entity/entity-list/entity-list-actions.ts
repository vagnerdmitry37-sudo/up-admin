import { computed, inject } from '@angular/core';
import { ActivatedRoute, Params, Router, UrlTree } from '@angular/router';
import { EntityName } from '@core/request-tracker/tracked-request';
import { ActionService } from '@shared/actions/action.service';

export type EditorLink = (queryParams: Params) => UrlTree;

export interface EntityListActionsOptions {
  entityName: () => EntityName;
  selectedId: () => string | undefined;
  editorQueryParams: () => Params;
  editorLink: () => EditorLink | undefined;
  canOpenEditor: () => boolean;
  deleteEntities: () => (ids: string[]) => Promise<void>;
  afterDelete: () => void;
}

export const registerEntityListActions = (list: EntityListActionsOptions) => {
  const router = inject(Router);
  const route = inject(ActivatedRoute);
  const hasSelection = computed(() => Boolean(list.selectedId()));
  const canEdit = computed(() => list.canOpenEditor() && hasSelection());

  const editorLink = (queryParams?: Params) => {
    const params = { ...list.editorQueryParams(), ...queryParams };
    return (
      list.editorLink()?.(params) ??
      router.createUrlTree(['editor'], { relativeTo: route, queryParams: params })
    );
  };

  const createOrCopyLink = () => {
    const id = list.selectedId();
    return editorLink(id ? { copy: id } : undefined);
  };

  const editSelectedLink = () => {
    const id = list.selectedId();
    return id ? editorLink({ id }) : null;
  };

  const deleteSelected = async () => {
    const id = list.selectedId();
    if (id) {
      await list.deleteEntities()([id]);
      list.afterDelete();
    }
  };

  inject(ActionService).register(() => ({
    create: { link: createOrCopyLink, visible: list.canOpenEditor },
    edit: { link: editSelectedLink, visible: canEdit },
    delete: {
      run: deleteSelected,
      request: { entity: list.entityName(), operation: 'delete' },
      visible: hasSelection,
    },
  }));
};

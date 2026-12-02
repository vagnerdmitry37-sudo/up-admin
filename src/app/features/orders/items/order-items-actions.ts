import { computed, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EntityListApi } from '@core/entity-api';
import { ActionService } from '@shared/actions/action.service';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';

export interface OrderItemsActionsOptions {
  readonly orderId: () => string | undefined;
  readonly itemsApi: () => EntityListApi<unknown> | undefined;
  readonly selectedId: () => string | undefined;
  readonly afterDelete: () => void;
}

export function registerOrderItemsActions(options: OrderItemsActionsOptions): void {
  const router = inject(Router);
  const route = inject(ActivatedRoute);
  const entityDrafts = inject(EntityDrafts);

  const orderSaved = computed(() => Boolean(options.orderId()));
  const hasSelection = computed(() => Boolean(options.selectedId()));
  const canCreate = computed(() => orderSaved() && !entityDrafts.hasChanges());
  const canEdit = computed(() => canCreate() && hasSelection());
  const canDelete = computed(() => orderSaved() && hasSelection());

  const itemEditorLink = (itemQueryParams: Record<string, string> = {}) =>
    router.createUrlTree(['items'], {
      relativeTo: route.parent,
      queryParams: { order: options.orderId(), ...itemQueryParams },
    });

  const createOrCopyLink = () => {
    const id = options.selectedId();
    return itemEditorLink(id ? { copy: id } : {});
  };

  const editSelectedLink = () => {
    const id = options.selectedId();
    return id ? itemEditorLink({ id }) : null;
  };

  const deleteSelected = async () => {
    const itemsApi = options.itemsApi();
    const id = options.selectedId();
    if (itemsApi && id) {
      await itemsApi.delete([id]);
      options.afterDelete();
    }
  };

  inject(ActionService).register(() => ({
    create: { link: createOrCopyLink, visible: canCreate },
    edit: { link: editSelectedLink, visible: canEdit },
    delete: {
      run: deleteSelected,
      request: { entity: 'item', operation: 'delete' },
      visible: canDelete,
    },
  }));
}

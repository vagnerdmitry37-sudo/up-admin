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

  const orderUnsaved = computed(() => !options.orderId());
  const nothingSelected = computed(() => !options.selectedId());
  const cannotCreate = computed(() => orderUnsaved() || entityDrafts.hasChanges());
  const cannotEdit = computed(() => cannotCreate() || nothingSelected());
  const cannotDelete = computed(() => orderUnsaved() || nothingSelected());

  const openItemEditor = (itemQueryParams: Record<string, string> = {}) =>
    router.navigate(['items'], {
      relativeTo: route.parent,
      queryParams: { order: options.orderId(), ...itemQueryParams },
    });

  const createOrCopy = () => {
    const id = options.selectedId();
    return openItemEditor(id ? { copy: id } : {});
  };

  const editSelected = () => {
    const id = options.selectedId();
    return id ? openItemEditor({ id }) : undefined;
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
    create: { run: createOrCopy, disabled: cannotCreate },
    edit: { run: editSelected, disabled: cannotEdit },
    delete: {
      run: deleteSelected,
      disabled: cannotDelete,
      request: { entity: 'item', operation: 'delete' },
    },
  }));
}

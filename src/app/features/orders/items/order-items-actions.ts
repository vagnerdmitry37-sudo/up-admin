import { computed, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EntityListApi } from '@core/entity-api';
import { ActionService } from '@shared/actions/action.service';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';
import { joinRouteIds } from '@shared/route-ids/route-ids';

export interface OrderItemsActionsOptions {
  readonly orderId: () => string | undefined;
  readonly itemsApi: () => EntityListApi<unknown> | undefined;
  readonly selectedIds: () => string[];
  readonly active: () => boolean;
  readonly afterDelete: () => void;
}

export function registerOrderItemsActions(options: OrderItemsActionsOptions): void {
  const router = inject(Router);
  const route = inject(ActivatedRoute);
  const entityDrafts = inject(EntityDrafts);

  const orderUnsaved = computed(() => !options.orderId());
  const nothingSelected = computed(() => options.selectedIds().length === 0);
  const cannotCreate = computed(() => orderUnsaved() || entityDrafts.hasChanges());
  const cannotEdit = computed(() => cannotCreate() || nothingSelected());
  const cannotDelete = computed(() => orderUnsaved() || nothingSelected());

  const openItemEditor = (ids: string[] = []) =>
    router.navigate(['items'], {
      relativeTo: route.parent,
      queryParams: {
        order: options.orderId(),
        orders: route.snapshot.queryParams['ids'],
        ids: ids.length > 0 ? joinRouteIds(ids) : undefined,
      },
    });

  const deleteSelected = async () => {
    const itemsApi = options.itemsApi();
    const ids = options.selectedIds();
    if (itemsApi && ids.length > 0) {
      await itemsApi.delete(ids);
      options.afterDelete();
    }
  };

  inject(ActionService).register(() =>
    options.active()
      ? {
          create: { run: () => openItemEditor(), disabled: cannotCreate },
          edit: { run: () => openItemEditor(options.selectedIds()), disabled: cannotEdit },
          delete: {
            run: deleteSelected,
            disabled: cannotDelete,
            request: { entity: 'item', operation: 'delete' },
          },
        }
      : {},
  );
}

import { computed, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Order } from '@core/api/models';
import { ActionService } from '@shared/actions/action.service';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';
import { joinRouteIds } from '@shared/route-ids/route-ids';
import { OrderItemsService } from './order-items.service';

export interface OrderItemsActionsOptions {
  readonly orderId: () => string | undefined;
  readonly selectedIds: () => string[];
  readonly active: () => boolean;
  readonly afterDelete: (order: Order) => void;
}

export function registerOrderItemsActions(options: OrderItemsActionsOptions): void {
  const router = inject(Router);
  const route = inject(ActivatedRoute);
  const entityDrafts = inject(EntityDrafts);
  const orderItemsService = inject(OrderItemsService);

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
    const orderId = options.orderId();
    const ids = options.selectedIds();
    if (orderId && ids.length > 0) {
      options.afterDelete(await orderItemsService.delete(orderId, ids));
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

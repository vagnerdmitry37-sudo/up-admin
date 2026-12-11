import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { OrderItem, ProductSortField, ProductsPageResponse } from '@core/api/models';
import { failureSummaries } from '@core/request-error';
import { RowsPage } from '@shared/data-table/lazy-rows';
import { firstValueFrom, map } from 'rxjs';
import {
  CompleteOrderItemFormValue,
  toCreateOrderItemRequest,
  toUpdateOrderItemRequest,
} from './order-item-form-value';

const MAX_PRODUCT_OPTIONS = 20;

const itemsUrl = (orderId: string) => `orders/${orderId}/items`;

@Injectable({ providedIn: 'root' })
export class OrderItemsService {
  private apiClient = inject(ApiClient);

  list = (orderId: string, first: number, rows: number) =>
    this.apiClient.get<RowsPage<OrderItem>>(itemsUrl(orderId), {
      params: { first, rows },
      failureSummary: failureSummaries.load,
      pageData: true,
    });

  get = (orderId: string, itemId: string) =>
    this.apiClient
      .get<OrderItem[]>(`${itemsUrl(orderId)}/by-ids`, {
        params: { ids: [itemId] },
        failureSummary: failureSummaries.load,
        pageData: true,
      })
      .pipe(map(([item]) => item));

  create = (orderId: string, value: CompleteOrderItemFormValue) =>
    firstValueFrom(
      this.apiClient.post<OrderItem[]>(itemsUrl(orderId), [toCreateOrderItemRequest(value)], {
        failureSummary: failureSummaries.save,
      }),
    ).then(([item]) => item);

  update = (orderId: string, value: CompleteOrderItemFormValue & { id: string }) =>
    firstValueFrom(
      this.apiClient.put<OrderItem[]>(itemsUrl(orderId), [toUpdateOrderItemRequest(value)], {
        failureSummary: failureSummaries.save,
      }),
    ).then(([item]) => item);

  delete = (orderId: string, ids: string[]) =>
    firstValueFrom(
      this.apiClient.delete<void>(itemsUrl(orderId), {
        params: { ids },
        failureSummary: failureSummaries.delete,
      }),
    );

  move = (orderId: string, itemId: string, targetId: string) =>
    firstValueFrom(
      this.apiClient.put<void>(
        `${itemsUrl(orderId)}/order`,
        { id: itemId, targetId },
        { failureSummary: failureSummaries.reorder },
      ),
    );

  searchProducts = (query: string) =>
    this.apiClient
      .get<ProductsPageResponse>('products', {
        params: {
          globalFilter: query,
          rows: MAX_PRODUCT_OPTIONS,
          sortField: 'Name' satisfies ProductSortField,
        },
      })
      .pipe(map((page) => page.items));
}

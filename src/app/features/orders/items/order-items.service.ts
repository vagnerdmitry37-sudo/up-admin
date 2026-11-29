import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { API_BASE_URL } from '@core/api-base-url';
import {
  CreateOrderItemRequest,
  Order,
  OrderItem,
  ProductSortField,
  ProductsPageResponse,
  UpdateOrderItemRequest,
} from '@core/api/models';
import { RequestOperation, TrackedRequest } from '@core/request-tracker/tracked-request';
import { firstValueFrom, map } from 'rxjs';

const MAX_PRODUCT_OPTIONS = 20;

const itemsWithIds = (order: Order, ids: readonly string[]) =>
  order.items.filter((item) => ids.includes(item.id));

@Injectable({ providedIn: 'root' })
export class OrderItemsService {
  private readonly api = inject(ApiClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);
  private readonly url = `${this.apiBaseUrl}/orders`;
  private readonly track = (operation: RequestOperation): TrackedRequest => ({
    entity: 'item',
    operation,
  });

  private readonly itemsUrl = (orderId: string) => `${this.url}/${orderId}/items`;

  get = (orderId: string, ids: string[]) =>
    this.api
      .get<Order>(`${this.url}/${orderId}`, { track: this.track('get') })
      .pipe(map((order) => itemsWithIds(order, ids)));

  create = (orderId: string, requests: CreateOrderItemRequest[]) =>
    Promise.all(
      requests.map((request) =>
        firstValueFrom(
          this.api.post<OrderItem>(this.itemsUrl(orderId), request, {
            track: this.track('save'),
          }),
        ),
      ),
    );

  update = async (orderId: string, requests: UpdateOrderItemRequest[]) => {
    const order = await firstValueFrom(
      this.api.put<Order>(this.itemsUrl(orderId), requests, { track: this.track('save') }),
    );
    return itemsWithIds(
      order,
      requests.map((request) => request.id),
    );
  };

  delete = (orderId: string, ids: string[]) =>
    firstValueFrom(
      this.api.delete<Order>(this.itemsUrl(orderId), {
        params: { ids },
        track: this.track('delete'),
      }),
    );

  searchProducts = (query: string) =>
    this.api
      .get<ProductsPageResponse>(`${this.apiBaseUrl}/products`, {
        params: {
          globalFilter: query,
          rows: MAX_PRODUCT_OPTIONS,
          sortField: 'Name' satisfies ProductSortField,
        },
      })
      .pipe(map((page) => page.items));
}

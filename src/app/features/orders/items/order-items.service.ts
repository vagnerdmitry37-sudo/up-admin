import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { API_BASE_URL } from '@core/api-base-url';
import {
  CreateOrderItemRequest,
  OrderItem,
  ProductSortField,
  ProductsPageResponse,
  UpdateOrderItemRequest,
} from '@core/api/models';
import { EntityApi, EntityUpdate, entityApi } from '@core/entity-api';
import { map } from 'rxjs';
import {
  CompleteOrderItemFormValue,
  toCreateOrderItemRequest,
  toUpdateOrderItemRequest,
} from './order-item-form-value';

const MAX_PRODUCT_OPTIONS = 20;

@Injectable({ providedIn: 'root' })
export class OrderItemsService {
  private readonly apiClient = inject(ApiClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  forOrder = (
    orderId: string,
  ): EntityApi<OrderItem, CompleteOrderItemFormValue, EntityUpdate<CompleteOrderItemFormValue>> => {
    const itemsApi = entityApi<OrderItem, CreateOrderItemRequest, UpdateOrderItemRequest>(
      this.apiClient,
      `${this.apiBaseUrl}/orders/${orderId}/items`,
      'item',
    );
    return {
      ...itemsApi,
      create: (values) => itemsApi.create(values.map(toCreateOrderItemRequest)),
      update: (values) => itemsApi.update(values.map(toUpdateOrderItemRequest)),
    };
  };

  searchProducts = (query: string) =>
    this.apiClient
      .get<ProductsPageResponse>(`${this.apiBaseUrl}/products`, {
        params: {
          globalFilter: query,
          rows: MAX_PRODUCT_OPTIONS,
          sortField: 'Name' satisfies ProductSortField,
        },
      })
      .pipe(map((page) => page.items));
}

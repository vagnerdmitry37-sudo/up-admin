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
import { entityApi } from '@core/entity-api';
import { map } from 'rxjs';

const MAX_PRODUCT_OPTIONS = 20;

@Injectable({ providedIn: 'root' })
export class OrderItemsService {
  private readonly apiClient = inject(ApiClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  forOrder = (orderId: string) =>
    entityApi<OrderItem, CreateOrderItemRequest, UpdateOrderItemRequest>(
      this.apiClient,
      `${this.apiBaseUrl}/orders/${orderId}/items`,
      'item',
    );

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

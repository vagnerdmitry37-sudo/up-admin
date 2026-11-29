import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { API_BASE_URL } from '@core/api-base-url';
import {
  CreateOrderRequest,
  CustomersPageResponse,
  Order,
  UpdateOrderRequest,
} from '@core/api/models';
import { entityApi } from '@core/entity-api';
import { map } from 'rxjs';

const MAX_CUSTOMER_OPTIONS = 20;

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private readonly apiClient = inject(ApiClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  readonly api = entityApi<Order, CreateOrderRequest, UpdateOrderRequest>(
    this.apiClient,
    `${this.apiBaseUrl}/orders`,
    'order',
  );

  searchCustomers = (query: string) =>
    this.apiClient
      .get<CustomersPageResponse>(`${this.apiBaseUrl}/customers`, {
        params: { globalFilter: query, rows: MAX_CUSTOMER_OPTIONS },
      })
      .pipe(map((page) => page.items));
}

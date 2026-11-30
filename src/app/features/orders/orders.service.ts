import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { API_BASE_URL } from '@core/api-base-url';
import {
  CreateOrderRequest,
  CustomersPageResponse,
  Order,
  UpdateOrderRequest,
} from '@core/api/models';
import { EntityApi, EntityUpdate, entityApi } from '@core/entity-api';
import { map } from 'rxjs';
import { OrderFormValue, toCreateOrderRequest, toUpdateOrderRequest } from './order-form-value';

const MAX_CUSTOMER_OPTIONS = 20;

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private readonly apiClient = inject(ApiClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);
  private readonly ordersApi = entityApi<Order, CreateOrderRequest, UpdateOrderRequest>(
    this.apiClient,
    `${this.apiBaseUrl}/orders`,
    'order',
  );

  readonly api: EntityApi<Order, OrderFormValue, EntityUpdate<OrderFormValue>> = {
    ...this.ordersApi,
    create: (values) => this.ordersApi.create(values.map(toCreateOrderRequest)),
    update: (values) => this.ordersApi.update(values.map(toUpdateOrderRequest)),
  };

  searchCustomers = (query: string) =>
    this.apiClient
      .get<CustomersPageResponse>(`${this.apiBaseUrl}/customers`, {
        params: { globalFilter: query, rows: MAX_CUSTOMER_OPTIONS },
      })
      .pipe(map((page) => page.items));
}

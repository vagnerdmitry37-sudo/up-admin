import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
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
  private readonly ordersApi = entityApi<Order, CreateOrderRequest, UpdateOrderRequest>(
    this.apiClient,
    { url: 'orders', entity: 'order' },
  );

  readonly api: EntityApi<Order, OrderFormValue, EntityUpdate<OrderFormValue>> = {
    ...this.ordersApi,
    create: (values) => this.ordersApi.create(values.map(toCreateOrderRequest)),
    update: (values) => this.ordersApi.update(values.map(toUpdateOrderRequest)),
  };

  searchCustomers = (query: string) =>
    this.apiClient
      .get<CustomersPageResponse>('customers', {
        params: { globalFilter: query, rows: MAX_CUSTOMER_OPTIONS },
      })
      .pipe(map((page) => page.items));
}

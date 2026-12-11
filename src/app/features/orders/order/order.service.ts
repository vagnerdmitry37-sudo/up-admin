import { Injectable, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ApiClient } from '@core/api-client';
import { CustomersPageResponse, Order } from '@core/api/models';
import { failureSummaries } from '@core/request-error';
import { firstValueFrom, map } from 'rxjs';
import {
  CompleteOrderFormValue,
  toCreateOrderRequest,
  toUpdateOrderRequest,
} from './order-form-value';

const MAX_CUSTOMER_OPTIONS = 20;

@Injectable({ providedIn: 'root' })
export class OrderService {
  private apiClient = inject(ApiClient);
  private url = 'orders';

  order = (id: () => string | undefined) =>
    rxResource({
      params: () => id() || undefined,
      stream: ({ params }) =>
        this.apiClient
          .get<Order[]>(`${this.url}/by-ids`, {
            params: { ids: [params] },
            failureSummary: failureSummaries.load,
            pageData: true,
          })
          .pipe(map(([order]) => order)),
    });

  create = async (value: CompleteOrderFormValue) => {
    const [order] = await firstValueFrom(
      this.apiClient.post<Order[]>(this.url, [toCreateOrderRequest(value)], {
        failureSummary: failureSummaries.save,
      }),
    );
    return order;
  };

  update = async (value: CompleteOrderFormValue & { id: string }) => {
    const [order] = await firstValueFrom(
      this.apiClient.put<Order[]>(this.url, [toUpdateOrderRequest(value)], {
        failureSummary: failureSummaries.save,
      }),
    );
    return order;
  };

  searchCustomers = (query: string) =>
    this.apiClient
      .get<CustomersPageResponse>('customers', {
        params: { globalFilter: query, rows: MAX_CUSTOMER_OPTIONS },
      })
      .pipe(map((page) => page.items));
}

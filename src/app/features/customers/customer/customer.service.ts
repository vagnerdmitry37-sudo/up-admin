import { Injectable, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ApiClient } from '@core/api-client';
import { Customer } from '@core/api/models';
import { failureSummaries } from '@core/request-error';
import { firstValueFrom, map } from 'rxjs';
import {
  CustomerFormValue,
  toCreateCustomerRequest,
  toUpdateCustomerRequest,
} from './customer-form-value';

@Injectable({ providedIn: 'root' })
export class CustomerService {
  private apiClient = inject(ApiClient);
  private url = 'customers';

  customer = (id: () => string | undefined) =>
    rxResource({
      params: () => id() || undefined,
      stream: ({ params }) =>
        this.apiClient
          .get<Customer[]>(`${this.url}/by-ids`, {
            params: { ids: [params] },
            failureSummary: failureSummaries.load,
            pageData: true,
          })
          .pipe(map(([customer]) => customer)),
    });

  create = async (value: CustomerFormValue) => {
    const [customer] = await firstValueFrom(
      this.apiClient.post<Customer[]>(this.url, [toCreateCustomerRequest(value)], {
        failureSummary: failureSummaries.save,
      }),
    );
    return customer;
  };

  update = async (value: CustomerFormValue & { id: string }) => {
    const [customer] = await firstValueFrom(
      this.apiClient.put<Customer[]>(this.url, [toUpdateCustomerRequest(value)], {
        failureSummary: failureSummaries.save,
      }),
    );
    return customer;
  };
}

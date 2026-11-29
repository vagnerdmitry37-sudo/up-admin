import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { RequestOperation, TrackedRequest } from '@core/request-tracker/tracked-request';
import { API_BASE_URL } from '@core/api-base-url';
import {
  CreateCustomerRequest,
  Customer,
  CustomersPageResponse,
  UpdateCustomerRequest,
} from '@core/api/models';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CustomersService {
  private readonly api = inject(ApiClient);
  private readonly url = `${inject(API_BASE_URL)}/customers`;
  private readonly track = (operation: RequestOperation): TrackedRequest => ({
    entity: 'customer',
    operation,
  });

  list = (first: number, rows: number) =>
    this.api.get<CustomersPageResponse>(this.url, {
      params: { first, rows },
      track: this.track('list'),
    });

  get = (ids: string[]) =>
    this.api.get<Customer[]>(`${this.url}/by-ids`, {
      params: { ids },
      track: this.track('get'),
    });

  create = (requests: CreateCustomerRequest[]) =>
    firstValueFrom(this.api.post<Customer[]>(this.url, requests, { track: this.track('save') }));

  update = (requests: UpdateCustomerRequest[]) =>
    firstValueFrom(this.api.put<Customer[]>(this.url, requests, { track: this.track('save') }));

  delete = (ids: string[]) =>
    firstValueFrom(
      this.api.delete<void>(this.url, {
        params: { ids },
        track: this.track('delete'),
      }),
    );
}

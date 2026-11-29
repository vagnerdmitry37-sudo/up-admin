import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { API_BASE_URL } from '@core/api-base-url';
import { CreateCustomerRequest, Customer, UpdateCustomerRequest } from '@core/api/models';
import { entityApi } from '@core/entity-api';

@Injectable({ providedIn: 'root' })
export class CustomersService {
  readonly api = entityApi<Customer, CreateCustomerRequest, UpdateCustomerRequest>(
    inject(ApiClient),
    `${inject(API_BASE_URL)}/customers`,
    'customer',
  );
}

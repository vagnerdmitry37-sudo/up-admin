import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { CreateCustomerRequest, Customer, UpdateCustomerRequest } from '@core/api/models';
import { entityApi } from '@core/entity-api';

@Injectable({ providedIn: 'root' })
export class CustomersService {
  readonly api = entityApi<Customer, CreateCustomerRequest, UpdateCustomerRequest>(
    inject(ApiClient),
    { url: 'customers', entity: 'customer' },
  );
}

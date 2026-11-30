import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { API_BASE_URL } from '@core/api-base-url';
import { CreateCurrencyRequest, Currency, UpdateCurrencyRequest } from '@core/api/models';
import { entityApi } from '@core/entity-api';

@Injectable({ providedIn: 'root' })
export class CurrenciesService {
  readonly api = entityApi<Currency, CreateCurrencyRequest, UpdateCurrencyRequest>(
    inject(ApiClient),
    `${inject(API_BASE_URL)}/currencies`,
    'currency',
  );
}

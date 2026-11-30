import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { API_BASE_URL } from '@core/api-base-url';
import {
  CreateCurrencyRequest,
  CurrenciesPageResponse,
  Currency,
  UpdateBaseCurrencyRequest,
  UpdateCurrencyRequest,
} from '@core/api/models';
import { entityApi } from '@core/entity-api';
import { firstValueFrom } from 'rxjs';

const MAX_CURRENCIES = 200;

@Injectable({ providedIn: 'root' })
export class CurrenciesService {
  private readonly apiClient = inject(ApiClient);
  private readonly url = `${inject(API_BASE_URL)}/currencies`;

  readonly api = entityApi<Currency, CreateCurrencyRequest, UpdateCurrencyRequest>(
    this.apiClient,
    this.url,
    'currency',
  );

  currencies = () =>
    this.apiClient.resource<CurrenciesPageResponse>(() => `${this.url}?rows=${MAX_CURRENCIES}`);

  updateBaseCurrency = (request: UpdateBaseCurrencyRequest) =>
    firstValueFrom(
      this.apiClient.put<Currency>(`${this.url}/base-currency`, request, {
        track: { entity: 'currency', operation: 'save' },
      }),
    );
}

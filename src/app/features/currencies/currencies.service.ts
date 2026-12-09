import { Injectable, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ApiClient } from '@core/api-client';
import { failureSummaries } from '@core/request-error';
import {
  CreateCurrencyRequest,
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
  private readonly url = 'currencies';

  readonly api = entityApi<Currency, CreateCurrencyRequest, UpdateCurrencyRequest>(this.apiClient, {
    url: this.url,
  });

  currencies = () => rxResource({ stream: () => this.api.list(0, MAX_CURRENCIES) });

  updateBaseCurrency = (request: UpdateBaseCurrencyRequest) =>
    firstValueFrom(
      this.apiClient.put<Currency>(`${this.url}/base-currency`, request, {
        failureSummary: failureSummaries.save,
      }),
    );
}

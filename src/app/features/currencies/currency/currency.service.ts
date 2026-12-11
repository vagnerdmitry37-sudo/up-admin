import { Injectable, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ApiClient } from '@core/api-client';
import { failureSummaries } from '@core/request-error';
import { Currency } from '@core/api/models';
import { firstValueFrom, map } from 'rxjs';
import {
  CompleteCurrencyFormValue,
  toCreateCurrencyRequest,
  toUpdateCurrencyRequest,
} from './currency-form-value';

@Injectable({ providedIn: 'root' })
export class CurrencyService {
  private apiClient = inject(ApiClient);
  private url = 'currencies';

  currency = (id: () => string | undefined) =>
    rxResource({
      params: () => id() || undefined,
      stream: ({ params }) =>
        this.apiClient
          .get<Currency[]>(`${this.url}/by-ids`, {
            params: { ids: [params] },
            failureSummary: failureSummaries.load,
            pageData: true,
          })
          .pipe(map(([currency]) => currency)),
    });

  create = async (value: CompleteCurrencyFormValue) => {
    const [currency] = await firstValueFrom(
      this.apiClient.post<Currency[]>(this.url, [toCreateCurrencyRequest(value)], {
        failureSummary: failureSummaries.save,
      }),
    );
    return currency;
  };

  update = async (value: CompleteCurrencyFormValue & { id: string }) => {
    const [currency] = await firstValueFrom(
      this.apiClient.put<Currency[]>(this.url, [toUpdateCurrencyRequest(value)], {
        failureSummary: failureSummaries.save,
      }),
    );
    return currency;
  };
}

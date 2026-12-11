import { Injectable, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ApiClient } from '@core/api-client';
import { failureSummaries } from '@core/request-error';
import { CurrenciesPageResponse, Currency, UpdateBaseCurrencyRequest } from '@core/api/models';
import { firstValueFrom } from 'rxjs';

const MAX_CURRENCIES = 200;

@Injectable({ providedIn: 'root' })
export class CurrenciesService {
  private apiClient = inject(ApiClient);
  private url = 'currencies';

  list = (first: number, rows: number) =>
    this.apiClient.get<CurrenciesPageResponse>(this.url, {
      params: { first, rows },
      failureSummary: failureSummaries.load,
      pageData: true,
    });

  currencies = () => rxResource({ stream: () => this.list(0, MAX_CURRENCIES) });

  delete = (ids: string[]) =>
    firstValueFrom(
      this.apiClient.delete<void>(this.url, {
        params: { ids },
        failureSummary: failureSummaries.delete,
      }),
    );

  move = (id: string, targetId: string) =>
    firstValueFrom(
      this.apiClient.put<void>(
        `${this.url}/order`,
        { id, targetId },
        { failureSummary: failureSummaries.reorder },
      ),
    );

  updateBaseCurrency = (request: UpdateBaseCurrencyRequest) =>
    firstValueFrom(
      this.apiClient.put<Currency>(`${this.url}/base-currency`, request, {
        failureSummary: failureSummaries.save,
      }),
    );
}

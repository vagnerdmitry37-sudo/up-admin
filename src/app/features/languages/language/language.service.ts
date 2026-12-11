import { Injectable, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ApiClient } from '@core/api-client';
import { failureSummaries } from '@core/request-error';
import { Language } from '@core/api/models';
import { firstValueFrom, map } from 'rxjs';
import {
  LanguageFormValue,
  toCreateLanguageRequest,
  toUpdateLanguageRequest,
} from './language-form-value';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private apiClient = inject(ApiClient);
  private url = 'languages';

  language = (id: () => string | undefined) =>
    rxResource({
      params: () => id() || undefined,
      stream: ({ params }) =>
        this.apiClient
          .get<Language[]>(`${this.url}/by-ids`, {
            params: { ids: [params] },
            failureSummary: failureSummaries.load,
            pageData: true,
          })
          .pipe(map(([language]) => language)),
    });

  create = async (value: LanguageFormValue) => {
    const [language] = await firstValueFrom(
      this.apiClient.post<Language[]>(this.url, [toCreateLanguageRequest(value)], {
        failureSummary: failureSummaries.save,
      }),
    );
    return language;
  };

  update = async (value: LanguageFormValue & { id: string }) => {
    const [language] = await firstValueFrom(
      this.apiClient.put<Language[]>(this.url, [toUpdateLanguageRequest(value)], {
        failureSummary: failureSummaries.save,
      }),
    );
    return language;
  };
}

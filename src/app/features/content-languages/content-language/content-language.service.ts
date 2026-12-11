import { Injectable, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ApiClient } from '@core/api-client';
import { failureSummaries } from '@core/request-error';
import { ContentLanguage } from '@core/api/models';
import { firstValueFrom, map } from 'rxjs';
import {
  ContentLanguageFormValue,
  toCreateContentLanguageRequest,
  toUpdateContentLanguageRequest,
} from './content-language-form-value';

@Injectable({ providedIn: 'root' })
export class ContentLanguageService {
  private apiClient = inject(ApiClient);
  private url = 'content-languages';

  language = (id: () => string | undefined) =>
    rxResource({
      params: () => id() || undefined,
      stream: ({ params }) =>
        this.apiClient
          .get<ContentLanguage[]>(`${this.url}/by-ids`, {
            params: { ids: [params] },
            failureSummary: failureSummaries.load,
            pageData: true,
          })
          .pipe(map(([language]) => language)),
    });

  create = async (value: ContentLanguageFormValue) => {
    const [language] = await firstValueFrom(
      this.apiClient.post<ContentLanguage[]>(this.url, [toCreateContentLanguageRequest(value)], {
        failureSummary: failureSummaries.save,
      }),
    );
    return language;
  };

  update = async (value: ContentLanguageFormValue & { id: string }) => {
    const [language] = await firstValueFrom(
      this.apiClient.put<ContentLanguage[]>(this.url, [toUpdateContentLanguageRequest(value)], {
        failureSummary: failureSummaries.save,
      }),
    );
    return language;
  };
}

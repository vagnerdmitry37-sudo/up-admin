import { Injectable, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ApiClient } from '@core/api-client';
import { failureSummaries } from '@core/request-error';
import {
  ContentLanguage,
  ContentLanguagesPageResponse,
  UpdateDefaultContentLanguageRequest,
} from '@core/api/models';
import { firstValueFrom } from 'rxjs';

const MAX_LANGUAGES = 100;

@Injectable({ providedIn: 'root' })
export class ContentLanguagesService {
  private apiClient = inject(ApiClient);
  private url = 'content-languages';

  list = (first: number, rows: number) =>
    this.apiClient.get<ContentLanguagesPageResponse>(this.url, {
      params: { first, rows },
      failureSummary: failureSummaries.load,
      pageData: true,
    });

  languages = () => rxResource({ stream: () => this.list(0, MAX_LANGUAGES) });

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

  updateDefaultLanguage = (request: UpdateDefaultContentLanguageRequest) =>
    firstValueFrom(
      this.apiClient.put<ContentLanguage>(`${this.url}/default-language`, request, {
        failureSummary: failureSummaries.save,
      }),
    );
}

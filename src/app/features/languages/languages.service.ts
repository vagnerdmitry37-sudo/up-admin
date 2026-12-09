import { Injectable, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ApiClient } from '@core/api-client';
import { failureSummaries } from '@core/request-error';
import {
  CreateLanguageRequest,
  Language,
  UpdateDefaultLanguageRequest,
  UpdateLanguageRequest,
} from '@core/api/models';
import { entityApi } from '@core/entity-api';
import { firstValueFrom } from 'rxjs';

const MAX_LANGUAGES = 100;

@Injectable({ providedIn: 'root' })
export class LanguagesService {
  private readonly apiClient = inject(ApiClient);
  private readonly url = 'languages';

  readonly api = entityApi<Language, CreateLanguageRequest, UpdateLanguageRequest>(this.apiClient, {
    url: this.url,
  });

  languages = () => rxResource({ stream: () => this.api.list(0, MAX_LANGUAGES) });

  updateDefaultLanguage = (request: UpdateDefaultLanguageRequest) =>
    firstValueFrom(
      this.apiClient.put<Language>(`${this.url}/default-language`, request, {
        failureSummary: failureSummaries.save,
      }),
    );
}

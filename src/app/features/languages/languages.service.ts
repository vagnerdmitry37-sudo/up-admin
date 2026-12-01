import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { API_BASE_URL } from '@core/api-base-url';
import {
  CreateLanguageRequest,
  Language,
  LanguagesPageResponse,
  UpdateDefaultLanguageRequest,
  UpdateLanguageRequest,
} from '@core/api/models';
import { entityApi } from '@core/entity-api';
import { firstValueFrom } from 'rxjs';

const MAX_LANGUAGES = 100;

@Injectable({ providedIn: 'root' })
export class LanguagesService {
  private readonly apiClient = inject(ApiClient);
  private readonly url = `${inject(API_BASE_URL)}/languages`;

  readonly api = entityApi<Language, CreateLanguageRequest, UpdateLanguageRequest>(
    this.apiClient,
    this.url,
    'language',
  );

  languages = () =>
    this.apiClient.resource<LanguagesPageResponse>(() => `${this.url}?rows=${MAX_LANGUAGES}`);

  updateDefaultLanguage = (request: UpdateDefaultLanguageRequest) =>
    firstValueFrom(
      this.apiClient.put<Language>(`${this.url}/default-language`, request, {
        track: { entity: 'language', operation: 'save' },
      }),
    );
}

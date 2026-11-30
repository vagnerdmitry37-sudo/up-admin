import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { API_BASE_URL } from '@core/api-base-url';
import { CreateLanguageRequest, Language, UpdateLanguageRequest } from '@core/api/models';
import { entityApi } from '@core/entity-api';

@Injectable({ providedIn: 'root' })
export class LanguagesService {
  readonly api = entityApi<Language, CreateLanguageRequest, UpdateLanguageRequest>(
    inject(ApiClient),
    `${inject(API_BASE_URL)}/languages`,
    'language',
  );
}

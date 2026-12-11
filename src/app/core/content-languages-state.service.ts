import { Injectable, computed, inject } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { ApiClient } from '@core/api-client';
import { failureSummaries } from '@core/request-error';
import { filter } from 'rxjs';
import { ContentLanguagesPageResponse } from './api/models';

const MAX_LANGUAGES = 100;
const CHANNEL_NAME = 'up-content-languages';

@Injectable({ providedIn: 'root' })
export class ContentLanguagesState {
  private apiClient = inject(ApiClient);
  private browserTabs = new BroadcastChannel(CHANNEL_NAME);

  private loaded = rxResource({
    stream: () =>
      this.apiClient.get<ContentLanguagesPageResponse>('content-languages', {
        params: { rows: MAX_LANGUAGES },
        failureSummary: failureSummaries.load,
        pageData: true,
      }),
  });

  languages = computed(() => (this.loaded.hasValue() ? this.loaded.value().items : undefined));
  defaultLanguage = computed(() => this.languages()?.find((language) => language.isDefault));

  constructor() {
    this.browserTabs.onmessage = () => this.loaded.reload();

    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd && this.loaded.status() === 'error'),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.loaded.reload());
  }

  refresh(): void {
    this.loaded.reload();
    this.browserTabs.postMessage(null);
  }
}

import { Injectable, computed, inject } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { ContentLanguagesService } from '@core/content-languages.service';
import { filter } from 'rxjs';

const MAX_LANGUAGES = 100;
const CHANNEL_NAME = 'up-content-languages';

@Injectable({ providedIn: 'root' })
export class ContentLanguagesState {
  private contentLanguagesService = inject(ContentLanguagesService);
  private browserTabs = new BroadcastChannel(CHANNEL_NAME);

  private loaded = rxResource({
    stream: () => this.contentLanguagesService.list(0, MAX_LANGUAGES),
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

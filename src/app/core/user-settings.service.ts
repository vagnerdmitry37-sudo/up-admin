import { Injectable, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ApiClient } from '@core/api-client';
import { SessionService } from '@core/session.service';
import { firstValueFrom } from 'rxjs';
import { Theme, UpdateUserSettingsRequest, UserSettings } from './api/models';

@Injectable({ providedIn: 'root' })
export class UserSettingsService {
  private readonly apiClient = inject(ApiClient);
  private readonly sessionService = inject(SessionService);
  private readonly url = 'user-settings';

  private readonly saved = rxResource({
    params: () => this.sessionService.isAuthenticated() || undefined,
    stream: () =>
      this.apiClient.get<UserSettings>(this.url, {
        track: { entity: 'setting', operation: 'get' },
      }),
  });

  private readonly selectedTheme = signal<Theme | undefined>(undefined);

  readonly settings = computed(() => (this.saved.hasValue() ? this.saved.value() : undefined));

  readonly theme = computed(() => this.selectedTheme() ?? this.settings()?.theme);

  async update(request: UpdateUserSettingsRequest): Promise<void> {
    const settings = await firstValueFrom(
      this.apiClient.put<UserSettings>(this.url, request, {
        track: { entity: 'setting', operation: 'save' },
      }),
    );
    this.saved.set(settings);
  }

  async selectTheme(theme: Theme): Promise<void> {
    const settings = this.settings();
    if (!settings) {
      return;
    }
    this.selectedTheme.set(theme);
    try {
      await this.update({ ...settings, theme });
    } finally {
      this.selectedTheme.set(undefined);
    }
  }
}

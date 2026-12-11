import { Injectable, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ApiClient } from '@core/api-client';
import { failureSummaries } from '@core/request-error';
import { SessionService } from '@core/session.service';
import { firstValueFrom } from 'rxjs';
import { InterfaceLanguage, Theme, UpdateUserSettingsRequest, UserSettings } from './api/models';

@Injectable({ providedIn: 'root' })
export class UserSettingsService {
  private apiClient = inject(ApiClient);
  private sessionService = inject(SessionService);
  private url = 'user-settings';

  private saved = rxResource({
    params: () => this.sessionService.isAuthenticated() || undefined,
    stream: () =>
      this.apiClient.get<UserSettings>(this.url, {
        failureSummary: failureSummaries.load,
        pageData: true,
      }),
  });

  private selectedTheme = signal<Theme | undefined>(undefined);
  private selectedInterfaceLanguage = signal<InterfaceLanguage | undefined>(undefined);

  settings = computed(() => (this.saved.hasValue() ? this.saved.value() : undefined));

  theme = computed(() => this.selectedTheme() ?? this.settings()?.theme);

  interfaceLanguage = computed(
    () => this.selectedInterfaceLanguage() ?? this.settings()?.interfaceLanguage,
  );

  async update(request: UpdateUserSettingsRequest): Promise<void> {
    const settings = await firstValueFrom(
      this.apiClient.put<UserSettings>(this.url, request, {
        failureSummary: failureSummaries.save,
      }),
    );
    this.saved.set(settings);
  }

  async selectTheme(theme: Theme): Promise<void> {
    const settings = this.settings();
    if (!settings) return;
    this.selectedTheme.set(theme);
    try {
      await this.update({ ...settings, theme });
    } finally {
      this.selectedTheme.set(undefined);
    }
  }

  async selectInterfaceLanguage(interfaceLanguage: InterfaceLanguage): Promise<void> {
    const settings = this.settings();
    if (!settings) return;
    this.selectedInterfaceLanguage.set(interfaceLanguage);
    try {
      await this.update({ ...settings, interfaceLanguage });
    } finally {
      this.selectedInterfaceLanguage.set(undefined);
    }
  }
}

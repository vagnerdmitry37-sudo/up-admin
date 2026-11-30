import { Injectable, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ApiClient } from '@core/api-client';
import { API_BASE_URL } from '@core/api-base-url';
import { SessionService } from '@core/session.service';
import { firstValueFrom } from 'rxjs';
import { UpdateUserSettingsRequest, UserSettings } from './api/models';

@Injectable({ providedIn: 'root' })
export class UserSettingsService {
  private readonly apiClient = inject(ApiClient);
  private readonly sessionService = inject(SessionService);
  private readonly url = `${inject(API_BASE_URL)}/user-settings`;

  private readonly saved = rxResource({
    params: () => this.sessionService.isAuthenticated() || undefined,
    stream: () =>
      this.apiClient.get<UserSettings>(this.url, {
        track: { entity: 'setting', operation: 'get' },
      }),
  });

  readonly settings = computed(() => (this.saved.hasValue() ? this.saved.value() : undefined));

  async update(request: UpdateUserSettingsRequest): Promise<void> {
    const settings = await firstValueFrom(
      this.apiClient.put<UserSettings>(this.url, request, {
        track: { entity: 'setting', operation: 'save' },
      }),
    );
    this.saved.set(settings);
  }
}

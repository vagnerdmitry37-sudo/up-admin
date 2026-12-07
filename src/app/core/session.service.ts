import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { firstValueFrom } from 'rxjs';
import { AccessToken } from './api/models';

const TOKEN_EXPIRY_MARGIN_MS = 1000;
const REJECTED_CREDENTIAL_STATUSES = [400, 401];
const REFRESH_LOCK_NAME = 'up-auth-refresh';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly api = inject(ApiClient);
  private readonly authUrl = 'auth';
  private readonly token = signal<string | null>(null);
  private expiresAt: number | null = null;
  private refreshing: Promise<string | null> | null = null;

  readonly accessToken = this.token.asReadonly();
  readonly isAuthenticated = computed(() => this.token() !== null);

  async login(email: string, password: string): Promise<boolean> {
    try {
      await this.requestToken('login', { email, password });
      return true;
    } catch (error) {
      if (this.isRejectedCredential(error)) {
        return false;
      }
      throw error;
    }
  }

  restore = () => this.refresh().catch(() => null);

  isExpired = () =>
    this.token() !== null &&
    this.expiresAt !== null &&
    this.expiresAt - Date.now() <= TOKEN_EXPIRY_MARGIN_MS;

  refresh(): Promise<string | null> {
    this.refreshing ??= this.requestRefreshOneTabAtATime().finally(() => {
      this.refreshing = null;
    });
    return this.refreshing;
  }

  private requestRefreshOneTabAtATime = (): Promise<string | null> =>
    typeof navigator !== 'undefined' && navigator.locks
      ? navigator.locks.request(REFRESH_LOCK_NAME, () => this.requestRefresh())
      : this.requestRefresh();

  async logout(): Promise<void> {
    try {
      await firstValueFrom(this.api.post<void>(`${this.authUrl}/logout`, {}));
    } finally {
      this.clearToken();
    }
  }

  private async requestRefresh(): Promise<string | null> {
    try {
      return await this.requestToken('refresh', {});
    } catch (error) {
      if (!this.isRejectedCredential(error)) {
        throw error;
      }
      this.clearToken();
      return null;
    }
  }

  private async requestToken(endpoint: 'login' | 'refresh', body: object): Promise<string> {
    const { accessToken, expiresAt } = await firstValueFrom(
      this.api.post<AccessToken>(`${this.authUrl}/${endpoint}`, body),
    );
    this.expiresAt = Date.parse(expiresAt);
    this.token.set(accessToken);
    return accessToken;
  }

  private clearToken(): void {
    this.expiresAt = null;
    this.token.set(null);
  }

  private isRejectedCredential(error: unknown) {
    return (
      error instanceof HttpErrorResponse && REJECTED_CREDENTIAL_STATUSES.includes(error.status)
    );
  }
}

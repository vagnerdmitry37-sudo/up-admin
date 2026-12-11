import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { CreateUserRequest, Invitation, User, UsersPageResponse } from '@core/api/models';
import { failureSummaries } from '@core/request-error';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class UsersService {
  private apiClient = inject(ApiClient);
  private url = 'users';

  list = (first: number, rows: number) =>
    this.apiClient.get<UsersPageResponse>(this.url, {
      params: { first, rows },
      failureSummary: failureSummaries.load,
      pageData: true,
    });

  create = (user: CreateUserRequest) =>
    firstValueFrom(
      this.apiClient.post<User>(this.url, user, { failureSummary: failureSummaries.save }),
    );

  createInvitation = (userId: string) =>
    firstValueFrom(
      this.apiClient.post<Invitation>(
        `${this.url}/${userId}/invitations`,
        {},
        { failureSummary: failureSummaries.invite },
      ),
    );
}

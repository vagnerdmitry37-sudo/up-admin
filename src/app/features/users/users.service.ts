import { Injectable, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ApiClient } from '@core/api-client';
import {
  CreateUserRequest,
  UpdateUserRequest,
  UpdateUserStatusRequest,
  UserDetails,
  UsersPageResponse,
} from '@core/api/models';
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

  user = (id: () => string | undefined) =>
    rxResource({
      params: () => id() || undefined,
      stream: ({ params }) =>
        this.apiClient.get<UserDetails>(`${this.url}/${params}`, {
          failureSummary: failureSummaries.load,
          pageData: true,
        }),
    });

  create = (user: CreateUserRequest) =>
    firstValueFrom(
      this.apiClient.post<UserDetails>(this.url, user, { failureSummary: failureSummaries.save }),
    );

  update = (id: string, user: UpdateUserRequest) =>
    firstValueFrom(
      this.apiClient.put<UserDetails>(`${this.url}/${id}`, user, {
        failureSummary: failureSummaries.save,
      }),
    );

  updateStatus = (id: string, isActive: boolean) =>
    firstValueFrom(
      this.apiClient.put<UserDetails>(
        `${this.url}/${id}/status`,
        { isActive } satisfies UpdateUserStatusRequest,
        { failureSummary: failureSummaries.save },
      ),
    );

  updatePhoto(id: string, photo: File): Promise<UserDetails> {
    const body = new FormData();
    body.append('photo', photo);
    return firstValueFrom(
      this.apiClient.put<UserDetails>(`${this.url}/${id}/photo`, body, {
        failureSummary: failureSummaries.save,
      }),
    );
  }

  delete = (ids: string[]) =>
    firstValueFrom(
      this.apiClient.delete<void>(this.url, {
        params: { ids },
        failureSummary: failureSummaries.delete,
      }),
    );

  sendPasswordEmail = (userId: string) =>
    firstValueFrom(
      this.apiClient.post<void>(
        `${this.url}/${userId}/password-emails`,
        {},
        { failureSummary: failureSummaries.sendEmail },
      ),
    );
}

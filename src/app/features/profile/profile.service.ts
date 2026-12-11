import { Injectable, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ApiClient } from '@core/api-client';
import { Profile, UpdateProfileRequest } from '@core/api/models';
import { failureSummaries } from '@core/request-error';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private apiClient = inject(ApiClient);
  private url = 'profile';

  profile = () =>
    rxResource({
      stream: () =>
        this.apiClient.get<Profile>(this.url, {
          failureSummary: failureSummaries.load,
          pageData: true,
        }),
    });

  update = (request: UpdateProfileRequest) =>
    firstValueFrom(
      this.apiClient.put<Profile>(this.url, request, { failureSummary: failureSummaries.save }),
    );

  updatePhoto(photo: File): Promise<Profile> {
    const body = new FormData();
    body.append('photo', photo);
    return firstValueFrom(
      this.apiClient.put<Profile>(`${this.url}/photo`, body, {
        failureSummary: failureSummaries.save,
      }),
    );
  }
}

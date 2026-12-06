import { Injectable, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ApiClient } from '@core/api-client';
import { MvpSchedule, UpdateMvpScheduleRequest } from '@core/api/models';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class MvpSchedule2Service {
  private readonly apiClient = inject(ApiClient);

  private readonly url = (productId: string) => `products/${productId}/mvp-schedule`;

  schedule = (productId: () => string) =>
    rxResource({
      params: () => productId() || undefined,
      stream: ({ params }) =>
        this.apiClient.get<MvpSchedule | null>(this.url(params), {
          track: { entity: 'mvp-schedule', operation: 'get' },
        }),
    });

  save = (productId: string, request: UpdateMvpScheduleRequest) =>
    firstValueFrom(
      this.apiClient.put<MvpSchedule>(this.url(productId), request, {
        track: { entity: 'mvp-schedule', operation: 'save' },
      }),
    );
}

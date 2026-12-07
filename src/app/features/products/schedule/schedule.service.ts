import { Injectable, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ApiClient } from '@core/api-client';
import { Schedule, UpdateScheduleRequest } from '@core/api/models';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ScheduleService {
  private readonly apiClient = inject(ApiClient);

  private readonly url = (productId: string) => `products/${productId}/mvp-schedule`;

  schedule = (productId: () => string) =>
    rxResource({
      params: () => productId() || undefined,
      stream: ({ params }) =>
        this.apiClient.get<Schedule | null>(this.url(params), {
          track: { entity: 'schedule', operation: 'get' },
        }),
    });

  save = (productId: string, request: UpdateScheduleRequest) =>
    firstValueFrom(
      this.apiClient.put<Schedule>(this.url(productId), request, {
        track: { entity: 'schedule', operation: 'save' },
      }),
    );
}

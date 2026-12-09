import { Injectable, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ApiClient } from '@core/api-client';
import { failureSummaries } from '@core/request-error';
import { Schedule, UpdateScheduleRequest } from '@core/api/models';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SchedulesService {
  private readonly apiClient = inject(ApiClient);

  private readonly url = (productId: string) => `products/${productId}/schedule`;

  schedule = (productId: () => string) =>
    rxResource({
      params: () => productId() || undefined,
      stream: ({ params }) =>
        this.apiClient.get<Schedule | null>(this.url(params), {
          failureSummary: failureSummaries.load,
          pageData: true,
        }),
    });

  save = (productId: string, request: UpdateScheduleRequest) =>
    firstValueFrom(
      this.apiClient.put<Schedule>(this.url(productId), request, {
        failureSummary: failureSummaries.save,
      }),
    );
}

import { Injectable, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ApiClient } from '@core/api-client';
import { MvpSchedule } from '@core/api/models';
import { firstValueFrom } from 'rxjs';
import { SavableMvpScheduleFormValue, toUpdateMvpScheduleRequest } from './mvp-schedule-form-value';

@Injectable({ providedIn: 'root' })
export class MvpScheduleService {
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

  update = (productId: string, value: SavableMvpScheduleFormValue) =>
    firstValueFrom(
      this.apiClient.put<MvpSchedule>(this.url(productId), toUpdateMvpScheduleRequest(value), {
        track: { entity: 'mvp-schedule', operation: 'save' },
      }),
    );
}

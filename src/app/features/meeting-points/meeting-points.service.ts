import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { MeetingPointsPageResponse } from '@core/api/models';
import { failureSummaries } from '@core/request-error';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class MeetingPointsService {
  private apiClient = inject(ApiClient);
  private url = 'meeting-points';

  list = (first: number, rows: number) =>
    this.apiClient.get<MeetingPointsPageResponse>(this.url, {
      params: { first, rows },
      failureSummary: failureSummaries.load,
      pageData: true,
    });

  delete = (ids: string[]) =>
    firstValueFrom(
      this.apiClient.delete<void>(this.url, {
        params: { ids },
        failureSummary: failureSummaries.delete,
      }),
    );

  move = (id: string, targetId: string) =>
    firstValueFrom(
      this.apiClient.put<void>(
        `${this.url}/order`,
        { id, targetId },
        { failureSummary: failureSummaries.reorder },
      ),
    );
}

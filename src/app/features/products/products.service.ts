import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { ProductDetails, ProductsPageResponse } from '@core/api/models';
import { failureSummaries } from '@core/request-error';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private apiClient = inject(ApiClient);
  private url = 'products';

  list = (first: number, rows: number) =>
    this.apiClient.get<ProductsPageResponse>(this.url, {
      params: { first, rows },
      failureSummary: failureSummaries.load,
      pageData: true,
    });

  copy = (id: string) =>
    firstValueFrom(
      this.apiClient.post<ProductDetails[]>(`${this.url}/copies`, null, {
        params: { ids: [id] },
        failureSummary: failureSummaries.copy,
      }),
    );

  delete = (id: string) =>
    firstValueFrom(
      this.apiClient.delete<void>(this.url, {
        params: { ids: [id] },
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

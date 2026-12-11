import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import {
  ProductDetails,
  ProductsPageResponse,
  ProductStatus,
  UpdateProductStatusRequest,
} from '@core/api/models';
import { failureSummaries } from '@core/request-error';
import { firstValueFrom, map } from 'rxjs';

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

  product = (id: string) =>
    this.apiClient
      .get<ProductDetails[]>(`${this.url}/by-ids`, {
        params: { ids: [id] },
        failureSummary: failureSummaries.load,
        pageData: true,
      })
      .pipe(map(([product]) => product));

  updateStatus = (id: string, status: ProductStatus) =>
    firstValueFrom(
      this.apiClient.put<void>(
        `${this.url}/${id}/status`,
        { status } satisfies UpdateProductStatusRequest,
        { failureSummary: failureSummaries.save },
      ),
    );

  copy = (id: string) =>
    firstValueFrom(
      this.apiClient.post<ProductDetails[]>(`${this.url}/copies`, null, {
        params: { ids: [id] },
        failureSummary: failureSummaries.copy,
      }),
    );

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

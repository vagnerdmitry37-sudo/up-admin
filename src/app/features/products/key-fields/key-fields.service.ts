import { Injectable, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ApiClient } from '@core/api-client';
import { failureSummaries } from '@core/request-error';
import { ProductKeyFields, UpdateProductKeyFieldsRequest } from '@core/api/models';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class KeyFieldsService {
  private apiClient = inject(ApiClient);

  private url = (productId: string) => `products/${productId}/key-fields`;

  keyFields = (productId: () => string | undefined) =>
    rxResource({
      params: () => productId() || undefined,
      stream: ({ params }) =>
        this.apiClient.get<ProductKeyFields>(this.url(params), {
          failureSummary: failureSummaries.load,
        }),
    });

  save = (productId: string, request: UpdateProductKeyFieldsRequest) =>
    firstValueFrom(
      this.apiClient.put<ProductKeyFields>(this.url(productId), request, {
        failureSummary: failureSummaries.save,
      }),
    );
}

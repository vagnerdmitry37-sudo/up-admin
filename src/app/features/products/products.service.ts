import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { API_BASE_URL } from '@core/api-base-url';
import {
  CreateProductRequest,
  CurrenciesPageResponse,
  Image,
  Product,
  ProductDetails,
  UpdateImageOrderRequest,
  UpdateProductRequest,
} from '@core/api/models';
import { entityApi } from '@core/entity-api';
import { firstValueFrom } from 'rxjs';

const MAX_CURRENCIES = 200;

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private readonly apiClient = inject(ApiClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);
  private readonly imagesUrl = `${this.apiBaseUrl}/images`;

  readonly api = entityApi<ProductDetails, CreateProductRequest, UpdateProductRequest, Product>(
    this.apiClient,
    `${this.apiBaseUrl}/products`,
    'product',
  );

  currencies = () =>
    this.apiClient.resource<CurrenciesPageResponse>(
      () => `${this.apiBaseUrl}/currencies?rows=${MAX_CURRENCIES}`,
    );

  deleteImages = (ids: string[]) =>
    firstValueFrom(
      this.apiClient.delete<void>(this.imagesUrl, {
        params: { ids },
        track: { entity: 'image', operation: 'delete' },
      }),
    );

  getImages = (productIds: string[]) =>
    this.apiClient.get<Image[]>(this.imagesUrl, {
      params: { entityType: 'Product', entityIds: productIds },
    });

  updateImageOrder = (productId: string, imageIds: string[]) =>
    firstValueFrom(
      this.apiClient.put<Image[]>(`${this.imagesUrl}/order`, {
        entityType: 'Product',
        entityId: productId,
        imageIds,
      } satisfies UpdateImageOrderRequest),
    );

  uploadImages(productId: string, files: File[]): Promise<Image[]> {
    const form = new FormData();
    form.append('entityType', 'Product');
    form.append('entityId', productId);
    for (const file of files) {
      form.append('files', file, file.name);
    }
    return firstValueFrom(
      this.apiClient.post<Image[]>(this.imagesUrl, form, {
        track: { entity: 'product', operation: 'save' },
      }),
    );
  }
}

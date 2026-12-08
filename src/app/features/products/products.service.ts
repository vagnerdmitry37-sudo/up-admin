import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import {
  CreateProductRequest,
  Product,
  ProductDetails,
  UpdateProductRequest,
} from '@core/api/models';
import { entityApi } from '@core/entity-api';

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private readonly apiClient = inject(ApiClient);

  readonly api = entityApi<ProductDetails, CreateProductRequest, UpdateProductRequest, Product>(
    this.apiClient,
    { url: 'products', entity: 'product' },
  );
}

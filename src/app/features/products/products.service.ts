import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { API_BASE_URL } from '@core/api-base-url';
import {
  CreateProductRequest,
  CurrenciesPageResponse,
  Image,
  LanguagesPageResponse,
  Product,
  ProductDetails,
  ProductType,
  UpdateImageOrderRequest,
  UpdateProductRequest,
} from '@core/api/models';
import { EntityApi, EntityUpdate, entityApi } from '@core/entity-api';
import { ReferenceDataService } from '@core/reference-data.service';
import { ImageWriter, saveStagedImages } from '@shared/image-upload/image-writer';
import { firstValueFrom } from 'rxjs';
import {
  CompleteProductFormValue,
  ProductFormValue,
  toCreateProductRequest,
  toUpdateProductRequest,
} from './product-form-value';
import { typeHasRoute } from './product-types';

const MAX_CURRENCIES = 200;
const MAX_LANGUAGES = 100;

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private readonly apiClient = inject(ApiClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);
  private readonly imagesUrl = `${this.apiBaseUrl}/images`;
  private readonly productsApi = entityApi<
    ProductDetails,
    CreateProductRequest,
    UpdateProductRequest,
    Product
  >(this.apiClient, `${this.apiBaseUrl}/products`, 'product');

  readonly api: EntityApi<
    ProductDetails,
    CompleteProductFormValue,
    EntityUpdate<CompleteProductFormValue>,
    Product
  > = {
    ...this.productsApi,
    create: async (values) =>
      this.withImages(
        await this.productsApi.create(
          values.map((value) => toCreateProductRequest(value, this.hasRoute(value.type))),
        ),
        (_product, index) => values[index],
      ),
    update: async (values) =>
      this.withImages(
        await this.productsApi.update(
          values.map((value) => toUpdateProductRequest(value, this.hasRoute(value.type))),
        ),
        (product) => values.find((value) => value.id === product.id),
      ),
  };

  private readonly productTypes = inject(ReferenceDataService).productTypes;
  private readonly hasRoute = (type: ProductType) => typeHasRoute(this.productTypes(), type);

  readonly imageWriter: ImageWriter = {
    upload: (productId, files) => this.uploadImages(productId, files),
    delete: (ids) => this.deleteImages(ids),
    reorder: (productId, imageIds) => this.updateImageOrder(productId, imageIds),
  };

  currencies = () =>
    this.apiClient.resource<CurrenciesPageResponse>(
      () => `${this.apiBaseUrl}/currencies?rows=${MAX_CURRENCIES}`,
    );

  languages = () =>
    this.apiClient.resource<LanguagesPageResponse>(
      () => `${this.apiBaseUrl}/languages?rows=${MAX_LANGUAGES}`,
    );

  private async withImages(
    products: ProductDetails[],
    valueOf: (product: ProductDetails, index: number) => ProductFormValue | undefined,
  ): Promise<ProductDetails[]> {
    const uploads = await Promise.allSettled(
      products.map((product, index) =>
        saveStagedImages(valueOf(product, index)?.images ?? [], product.id, this.imageWriter),
      ),
    );
    return products.map((product, index) => {
      const upload = uploads[index];
      return upload?.status === 'fulfilled' && upload.value
        ? { ...product, images: upload.value }
        : product;
    });
  }

  private readonly deleteImages = (ids: string[]) =>
    firstValueFrom(
      this.apiClient.delete<void>(this.imagesUrl, {
        params: { ids },
        track: { entity: 'image', operation: 'delete' },
      }),
    );

  private readonly updateImageOrder = (productId: string, imageIds: string[]) =>
    firstValueFrom(
      this.apiClient.put<Image[]>(`${this.imagesUrl}/order`, {
        entityType: 'Product',
        entityId: productId,
        imageIds,
      } satisfies UpdateImageOrderRequest),
    );

  private uploadImages(productId: string, files: File[]): Promise<Image[]> {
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

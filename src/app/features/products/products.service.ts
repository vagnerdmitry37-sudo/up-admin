import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import {
  CreateProductRequest,
  CurrenciesPageResponse,
  Image,
  LanguagesPageResponse,
  MeetingPointsPageResponse,
  Product,
  ProductDetails,
  UpdateImageOrderRequest,
  UpdateProductRequest,
  VehiclesPageResponse,
} from '@core/api/models';
import { EntityApi, EntityUpdate, entityApi } from '@core/entity-api';
import { ImageWriter, saveStagedImages } from '@shared/image-upload/image-writer';
import { Observable, firstValueFrom, map } from 'rxjs';
import {
  CompleteProductFormValue,
  MeetingPointOption,
  ProductFormValue,
  toCreateProductRequest,
  toUpdateProductRequest,
  VehicleOption,
} from './product-form-value';

const MAX_CURRENCIES = 200;
const MAX_LANGUAGES = 100;
const MAX_MEETING_POINT_OPTIONS = 20;
const MAX_VEHICLE_OPTIONS = 20;

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private readonly apiClient = inject(ApiClient);
  private readonly imagesUrl = 'images';
  private readonly productsApi = entityApi<
    ProductDetails,
    CreateProductRequest,
    UpdateProductRequest,
    Product
  >(this.apiClient, { url: 'products', entity: 'product' });

  readonly api: EntityApi<
    ProductDetails,
    CompleteProductFormValue,
    EntityUpdate<CompleteProductFormValue>,
    Product
  > = {
    ...this.productsApi,
    create: async (values) =>
      this.withImages(
        await this.productsApi.create(values.map(toCreateProductRequest)),
        (_product, index) => values[index],
      ),
    update: async (values) =>
      this.withImages(
        await this.productsApi.update(values.map(toUpdateProductRequest)),
        (product) => values.find((value) => value.id === product.id),
      ),
  };

  readonly imageWriter: ImageWriter = {
    upload: (productId, files) => this.uploadImages(productId, files),
    delete: (ids) => this.deleteImages(ids),
    reorder: (productId, imageIds) => this.updateImageOrder(productId, imageIds),
  };

  currencies = () =>
    this.apiClient.resource<CurrenciesPageResponse>(() => `currencies?rows=${MAX_CURRENCIES}`);

  searchMeetingPoints = (query: string): Observable<MeetingPointOption[]> =>
    this.apiClient
      .get<MeetingPointsPageResponse>('meeting-points', {
        params: { globalFilter: query, rows: MAX_MEETING_POINT_OPTIONS },
      })
      .pipe(map((page) => page.items.map(({ id, name }) => ({ id, name }))));

  searchVehicles = (query: string): Observable<VehicleOption[]> =>
    this.apiClient
      .get<VehiclesPageResponse>('vehicles', {
        params: { globalFilter: query, rows: MAX_VEHICLE_OPTIONS },
      })
      .pipe(map((page) => page.items.map(({ id, name }) => ({ id, name }))));

  languages = () =>
    this.apiClient.resource<LanguagesPageResponse>(() => `languages?rows=${MAX_LANGUAGES}`);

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

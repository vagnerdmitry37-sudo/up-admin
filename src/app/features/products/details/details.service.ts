import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { failureSummaries } from '@core/request-error';
import {
  CurrenciesPageResponse,
  Image,
  LanguagesPageResponse,
  MeetingPointsPageResponse,
  ProductDetails,
  UpdateImageOrderRequest,
  VehiclesPageResponse,
} from '@core/api/models';
import { ImageWriter, saveStagedImages } from '@shared/image-upload/image-writer';
import { Observable, firstValueFrom, map } from 'rxjs';
import {
  CompleteDetailsFormValue,
  MeetingPointOption,
  DetailsFormValue,
  toCreateProductRequest,
  toUpdateProductRequest,
  VehicleOption,
} from './details-form-value';

const MAX_CURRENCIES = 200;
const MAX_LANGUAGES = 100;
const MAX_MEETING_POINT_OPTIONS = 20;
const MAX_VEHICLE_OPTIONS = 20;

@Injectable({ providedIn: 'root' })
export class DetailsService {
  private readonly apiClient = inject(ApiClient);
  private readonly imagesUrl = 'images';
  private readonly productsUrl = 'products';

  product = (id: string) =>
    this.apiClient
      .get<ProductDetails[]>(`${this.productsUrl}/by-ids`, {
        params: { ids: [id] },
        failureSummary: failureSummaries.load,
        pageData: true,
      })
      .pipe(map(([product]) => product));

  create = async (value: CompleteDetailsFormValue) => {
    const [product] = await firstValueFrom(
      this.apiClient.post<ProductDetails[]>(this.productsUrl, [toCreateProductRequest(value)], {
        failureSummary: failureSummaries.save,
      }),
    );
    return this.withImages(product, value);
  };

  update = async (value: CompleteDetailsFormValue & { id: string }) => {
    const [product] = await firstValueFrom(
      this.apiClient.put<ProductDetails[]>(this.productsUrl, [toUpdateProductRequest(value)], {
        failureSummary: failureSummaries.save,
      }),
    );
    return this.withImages(product, value);
  };

  readonly imageWriter: ImageWriter = {
    upload: (productId, files) => this.uploadImages(productId, files),
    delete: (ids) => this.deleteImages(ids),
    reorder: (productId, imageIds) => this.updateImageOrder(productId, imageIds),
  };

  currencies = () =>
    this.apiClient.resource<CurrenciesPageResponse>(() => `currencies?rows=${MAX_CURRENCIES}`, {
      failureSummary: failureSummaries.load,
      pageData: true,
    });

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
    this.apiClient.resource<LanguagesPageResponse>(() => `languages?rows=${MAX_LANGUAGES}`, {
      failureSummary: failureSummaries.load,
      pageData: true,
    });

  private withImages = async (
    product: ProductDetails | undefined,
    value: DetailsFormValue,
  ): Promise<ProductDetails | undefined> => {
    if (!product) {
      return product;
    }
    const images = await saveStagedImages(value.images, product.id, this.imageWriter).catch(
      () => undefined,
    );
    return images ? { ...product, images } : product;
  };

  private readonly deleteImages = (ids: string[]) =>
    firstValueFrom(
      this.apiClient.delete<void>(this.imagesUrl, {
        params: { ids },
        failureSummary: failureSummaries.delete,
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
        failureSummary: failureSummaries.save,
      }),
    );
  }
}

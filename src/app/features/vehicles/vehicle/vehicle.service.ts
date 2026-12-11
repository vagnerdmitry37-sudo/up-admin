import { Injectable, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ApiClient } from '@core/api-client';
import { failureSummaries } from '@core/request-error';
import {
  Image,
  ImageEntityType,
  ContentLanguagesPageResponse,
  VehicleDetails,
  UpdateImageOrderRequest,
} from '@core/api/models';
import { ImageWriter, saveStagedImages } from '@shared/image-upload/image-writer';
import { firstValueFrom, map } from 'rxjs';
import {
  VehicleFormValue,
  toCreateVehicleRequest,
  toUpdateVehicleRequest,
} from './vehicle-form-value';

const MAX_LANGUAGES = 100;
const IMAGE_ENTITY_TYPE: ImageEntityType = 'Vehicle';

@Injectable({ providedIn: 'root' })
export class VehicleService {
  private apiClient = inject(ApiClient);
  private url = 'vehicles';
  private imagesUrl = 'images';

  vehicle = (id: () => string | undefined) =>
    rxResource({
      params: () => id() || undefined,
      stream: ({ params }) =>
        this.apiClient
          .get<VehicleDetails[]>(`${this.url}/by-ids`, {
            params: { ids: [params] },
            failureSummary: failureSummaries.load,
            pageData: true,
          })
          .pipe(map(([vehicle]) => vehicle)),
    });

  create = async (value: VehicleFormValue) => {
    const [vehicle] = await firstValueFrom(
      this.apiClient.post<VehicleDetails[]>(this.url, [toCreateVehicleRequest(value)], {
        failureSummary: failureSummaries.save,
      }),
    );
    return this.withImages(vehicle, value);
  };

  update = async (value: VehicleFormValue & { id: string }) => {
    const [vehicle] = await firstValueFrom(
      this.apiClient.put<VehicleDetails[]>(this.url, [toUpdateVehicleRequest(value)], {
        failureSummary: failureSummaries.save,
      }),
    );
    return this.withImages(vehicle, value);
  };

  imageWriter: ImageWriter = {
    upload: (vehicleId, files) => this.uploadImages(vehicleId, files),
    delete: (ids) => this.deleteImages(ids),
    reorder: (vehicleId, imageIds) => this.updateImageOrder(vehicleId, imageIds),
  };

  languages = () =>
    this.apiClient.resource<ContentLanguagesPageResponse>(
      () => `content-languages?rows=${MAX_LANGUAGES}`,
      {
        failureSummary: failureSummaries.load,
        pageData: true,
      },
    );

  private withImages = async (
    vehicle: VehicleDetails | undefined,
    value: VehicleFormValue,
  ): Promise<VehicleDetails | undefined> => {
    if (!vehicle) return vehicle;
    const images = await saveStagedImages(value.images, vehicle.id, this.imageWriter).catch(
      () => undefined,
    );
    return images ? { ...vehicle, images } : vehicle;
  };

  private deleteImages = (ids: string[]) =>
    firstValueFrom(
      this.apiClient.delete<void>(this.imagesUrl, {
        params: { ids },
        failureSummary: failureSummaries.delete,
      }),
    );

  private updateImageOrder = (vehicleId: string, imageIds: string[]) =>
    firstValueFrom(
      this.apiClient.put<Image[]>(`${this.imagesUrl}/order`, {
        entityType: IMAGE_ENTITY_TYPE,
        entityId: vehicleId,
        imageIds,
      } satisfies UpdateImageOrderRequest),
    );

  private uploadImages(vehicleId: string, files: File[]): Promise<Image[]> {
    const form = new FormData();
    form.append('entityType', IMAGE_ENTITY_TYPE);
    form.append('entityId', vehicleId);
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

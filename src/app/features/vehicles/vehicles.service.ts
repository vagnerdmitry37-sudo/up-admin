import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { failureSummaries } from '@core/request-error';
import {
  CreateVehicleRequest,
  Image,
  ImageEntityType,
  LanguagesPageResponse,
  Vehicle,
  VehicleDetails,
  UpdateImageOrderRequest,
  UpdateVehicleRequest,
} from '@core/api/models';
import { EntityApi, EntityUpdate, entityApi } from '@core/entity-api';
import { ImageWriter, saveStagedImages } from '@shared/image-upload/image-writer';
import { firstValueFrom } from 'rxjs';
import {
  VehicleFormValue,
  toCreateVehicleRequest,
  toUpdateVehicleRequest,
} from './vehicle-form-value';

const MAX_LANGUAGES = 100;
const IMAGE_ENTITY_TYPE: ImageEntityType = 'Vehicle';

@Injectable({ providedIn: 'root' })
export class VehiclesService {
  private readonly apiClient = inject(ApiClient);
  private readonly imagesUrl = 'images';
  private readonly vehiclesApi = entityApi<
    VehicleDetails,
    CreateVehicleRequest,
    UpdateVehicleRequest,
    Vehicle
  >(this.apiClient, { url: 'vehicles' });

  readonly api: EntityApi<
    VehicleDetails,
    VehicleFormValue,
    EntityUpdate<VehicleFormValue>,
    Vehicle
  > = {
    ...this.vehiclesApi,
    create: async (values) =>
      this.withImages(
        await this.vehiclesApi.create(values.map(toCreateVehicleRequest)),
        (_vehicle, index) => values[index],
      ),
    update: async (values) =>
      this.withImages(
        await this.vehiclesApi.update(values.map(toUpdateVehicleRequest)),
        (vehicle) => values.find((value) => value.id === vehicle.id),
      ),
  };

  readonly imageWriter: ImageWriter = {
    upload: (vehicleId, files) => this.uploadImages(vehicleId, files),
    delete: (ids) => this.deleteImages(ids),
    reorder: (vehicleId, imageIds) => this.updateImageOrder(vehicleId, imageIds),
  };

  languages = () =>
    this.apiClient.resource<LanguagesPageResponse>(() => `languages?rows=${MAX_LANGUAGES}`);

  private async withImages(
    vehicles: VehicleDetails[],
    valueOf: (vehicle: VehicleDetails, index: number) => VehicleFormValue | undefined,
  ): Promise<VehicleDetails[]> {
    const uploads = await Promise.allSettled(
      vehicles.map((vehicle, index) =>
        saveStagedImages(valueOf(vehicle, index)?.images ?? [], vehicle.id, this.imageWriter),
      ),
    );
    return vehicles.map((vehicle, index) => {
      const upload = uploads[index];
      return upload?.status === 'fulfilled' && upload.value
        ? { ...vehicle, images: upload.value }
        : vehicle;
    });
  }

  private readonly deleteImages = (ids: string[]) =>
    firstValueFrom(
      this.apiClient.delete<void>(this.imagesUrl, {
        params: { ids },
        failureSummary: failureSummaries.delete,
      }),
    );

  private readonly updateImageOrder = (vehicleId: string, imageIds: string[]) =>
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

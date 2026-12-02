import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { API_BASE_URL } from '@core/api-base-url';
import {
  CreateMeetingPointRequest,
  Image,
  ImageEntityType,
  LanguagesPageResponse,
  MeetingPoint,
  MeetingPointDetails,
  UpdateImageOrderRequest,
  UpdateMeetingPointRequest,
} from '@core/api/models';
import { EntityApi, EntityUpdate, entityApi } from '@core/entity-api';
import { ImageWriter, saveStagedImages } from '@shared/image-upload/image-writer';
import { firstValueFrom } from 'rxjs';
import {
  MeetingPointFormValue,
  toCreateMeetingPointRequest,
  toUpdateMeetingPointRequest,
} from './meeting-point-form-value';

const MAX_LANGUAGES = 100;
const IMAGE_ENTITY_TYPE: ImageEntityType = 'MeetingPoint';

@Injectable({ providedIn: 'root' })
export class MeetingPointsService {
  private readonly apiClient = inject(ApiClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);
  private readonly imagesUrl = `${this.apiBaseUrl}/images`;
  private readonly meetingPointsApi = entityApi<
    MeetingPointDetails,
    CreateMeetingPointRequest,
    UpdateMeetingPointRequest,
    MeetingPoint
  >(this.apiClient, `${this.apiBaseUrl}/meeting-points`, 'meeting-point');

  readonly api: EntityApi<
    MeetingPointDetails,
    MeetingPointFormValue,
    EntityUpdate<MeetingPointFormValue>,
    MeetingPoint
  > = {
    ...this.meetingPointsApi,
    create: async (values) =>
      this.withImages(
        await this.meetingPointsApi.create(values.map(toCreateMeetingPointRequest)),
        (_meetingPoint, index) => values[index],
      ),
    update: async (values) =>
      this.withImages(
        await this.meetingPointsApi.update(values.map(toUpdateMeetingPointRequest)),
        (meetingPoint) => values.find((value) => value.id === meetingPoint.id),
      ),
  };

  readonly imageWriter: ImageWriter = {
    upload: (meetingPointId, files) => this.uploadImages(meetingPointId, files),
    delete: (ids) => this.deleteImages(ids),
    reorder: (meetingPointId, imageIds) => this.updateImageOrder(meetingPointId, imageIds),
  };

  languages = () =>
    this.apiClient.resource<LanguagesPageResponse>(
      () => `${this.apiBaseUrl}/languages?rows=${MAX_LANGUAGES}`,
    );

  private async withImages(
    meetingPoints: MeetingPointDetails[],
    valueOf: (
      meetingPoint: MeetingPointDetails,
      index: number,
    ) => MeetingPointFormValue | undefined,
  ): Promise<MeetingPointDetails[]> {
    const uploads = await Promise.allSettled(
      meetingPoints.map((meetingPoint, index) =>
        saveStagedImages(
          valueOf(meetingPoint, index)?.images ?? [],
          meetingPoint.id,
          this.imageWriter,
        ),
      ),
    );
    return meetingPoints.map((meetingPoint, index) => {
      const upload = uploads[index];
      return upload?.status === 'fulfilled' && upload.value
        ? { ...meetingPoint, images: upload.value }
        : meetingPoint;
    });
  }

  private readonly deleteImages = (ids: string[]) =>
    firstValueFrom(
      this.apiClient.delete<void>(this.imagesUrl, {
        params: { ids },
        track: { entity: 'image', operation: 'delete' },
      }),
    );

  private readonly updateImageOrder = (meetingPointId: string, imageIds: string[]) =>
    firstValueFrom(
      this.apiClient.put<Image[]>(`${this.imagesUrl}/order`, {
        entityType: IMAGE_ENTITY_TYPE,
        entityId: meetingPointId,
        imageIds,
      } satisfies UpdateImageOrderRequest),
    );

  private uploadImages(meetingPointId: string, files: File[]): Promise<Image[]> {
    const form = new FormData();
    form.append('entityType', IMAGE_ENTITY_TYPE);
    form.append('entityId', meetingPointId);
    for (const file of files) {
      form.append('files', file, file.name);
    }
    return firstValueFrom(
      this.apiClient.post<Image[]>(this.imagesUrl, form, {
        track: { entity: 'meeting-point', operation: 'save' },
      }),
    );
  }
}

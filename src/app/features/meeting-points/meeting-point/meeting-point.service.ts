import { Injectable, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ApiClient } from '@core/api-client';
import { failureSummaries } from '@core/request-error';
import {
  Image,
  ImageEntityType,
  ContentLanguagesPageResponse,
  MeetingPointDetails,
  UpdateImageOrderRequest,
} from '@core/api/models';
import { ImageWriter, saveStagedImages } from '@shared/image-upload/image-writer';
import { firstValueFrom, map } from 'rxjs';
import {
  MeetingPointFormValue,
  toCreateMeetingPointRequest,
  toUpdateMeetingPointRequest,
} from './meeting-point-form-value';

const MAX_LANGUAGES = 100;
const IMAGE_ENTITY_TYPE: ImageEntityType = 'MeetingPoint';

@Injectable({ providedIn: 'root' })
export class MeetingPointService {
  private apiClient = inject(ApiClient);
  private url = 'meeting-points';
  private imagesUrl = 'images';

  meetingPoint = (id: () => string | undefined) =>
    rxResource({
      params: () => id() || undefined,
      stream: ({ params }) =>
        this.apiClient
          .get<MeetingPointDetails[]>(`${this.url}/by-ids`, {
            params: { ids: [params] },
            failureSummary: failureSummaries.load,
            pageData: true,
          })
          .pipe(map(([meetingPoint]) => meetingPoint)),
    });

  create = async (value: MeetingPointFormValue) => {
    const [meetingPoint] = await firstValueFrom(
      this.apiClient.post<MeetingPointDetails[]>(this.url, [toCreateMeetingPointRequest(value)], {
        failureSummary: failureSummaries.save,
      }),
    );
    return this.withImages(meetingPoint, value);
  };

  update = async (value: MeetingPointFormValue & { id: string }) => {
    const [meetingPoint] = await firstValueFrom(
      this.apiClient.put<MeetingPointDetails[]>(this.url, [toUpdateMeetingPointRequest(value)], {
        failureSummary: failureSummaries.save,
      }),
    );
    return this.withImages(meetingPoint, value);
  };

  imageWriter: ImageWriter = {
    upload: (meetingPointId, files) => this.uploadImages(meetingPointId, files),
    delete: (ids) => this.deleteImages(ids),
    reorder: (meetingPointId, imageIds) => this.updateImageOrder(meetingPointId, imageIds),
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
    meetingPoint: MeetingPointDetails | undefined,
    value: MeetingPointFormValue,
  ): Promise<MeetingPointDetails | undefined> => {
    if (!meetingPoint) return meetingPoint;
    const images = await saveStagedImages(value.images, meetingPoint.id, this.imageWriter).catch(
      () => undefined,
    );
    return images ? { ...meetingPoint, images } : meetingPoint;
  };

  private deleteImages = (ids: string[]) =>
    firstValueFrom(
      this.apiClient.delete<void>(this.imagesUrl, {
        params: { ids },
        failureSummary: failureSummaries.delete,
      }),
    );

  private updateImageOrder = (meetingPointId: string, imageIds: string[]) =>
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
        failureSummary: failureSummaries.save,
      }),
    );
  }
}

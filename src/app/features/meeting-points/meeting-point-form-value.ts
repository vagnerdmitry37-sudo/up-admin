import {
  CreateMeetingPointRequest,
  MeetingPointDetails,
  UpdateMeetingPointRequest,
} from '@core/api/models';
import { EntityUpdate } from '@core/entity-api';
import { GalleryImage } from '@shared/image-upload/image-gallery';

type LocalizedText = Record<string, string>;

export interface MeetingPointLanguageTexts {
  name: string;
  description: string;
}

export type MeetingPointTexts = Record<string, MeetingPointLanguageTexts>;

export interface MeetingPointFormValue {
  texts: MeetingPointTexts;
  mapUrl: string;
  images: readonly GalleryImage[];
}

const toMeetingPointTexts = (meetingPoint: MeetingPointDetails): MeetingPointTexts => {
  const languageCodes = new Set([
    ...Object.keys(meetingPoint.name),
    ...Object.keys(meetingPoint.description),
  ]);
  return Object.fromEntries(
    [...languageCodes].map((languageCode) => [
      languageCode,
      {
        name: meetingPoint.name[languageCode] ?? '',
        description: meetingPoint.description[languageCode] ?? '',
      },
    ]),
  );
};

const toLocalizedText = (
  texts: MeetingPointTexts,
  textOf: (languageTexts: MeetingPointLanguageTexts) => string,
): LocalizedText =>
  Object.fromEntries(
    Object.entries(texts).flatMap(([languageCode, languageTexts]) => {
      const text = textOf(languageTexts);
      return text ? [[languageCode, text]] : [];
    }),
  );

export const toMeetingPointFormValue = (
  meetingPoint: MeetingPointDetails,
): MeetingPointFormValue => ({
  texts: toMeetingPointTexts(meetingPoint),
  mapUrl: meetingPoint.mapUrl,
  images: [],
});

export const toCreateMeetingPointRequest = (
  value: MeetingPointFormValue,
): CreateMeetingPointRequest => ({
  name: toLocalizedText(value.texts, (texts) => texts.name),
  description: toLocalizedText(value.texts, (texts) => texts.description),
  mapUrl: value.mapUrl,
});

export const toUpdateMeetingPointRequest = (
  value: EntityUpdate<MeetingPointFormValue>,
): UpdateMeetingPointRequest => ({ id: value.id, ...toCreateMeetingPointRequest(value) });

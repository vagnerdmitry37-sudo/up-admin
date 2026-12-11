import {
  FormControl,
  FormGroup,
  FormRecord,
  NonNullableFormBuilder,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import {
  CreateMeetingPointRequest,
  ContentLanguage,
  MeetingPointDetails,
  UpdateMeetingPointRequest,
} from '@core/api/models';
import { GalleryImage } from '@shared/image-upload/image-gallery';
import { defaultLanguageCode } from '@shared/language-texts-section/language-options';

type LocalizedText = Record<string, string>;

type LanguageTextsGroup = FormGroup<{
  name: FormControl<string>;
  description: FormControl<string>;
}>;

const NAME_MAX_LENGTH = 200;
const DESCRIPTION_MAX_LENGTH = 2000;
const MAP_URL_MAX_LENGTH = 2000;
const WEB_ADDRESS = /^https?:\/\/\S+$/;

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

const requiresNameInUsedLanguages =
  (defaultLanguage: string | undefined): ValidatorFn =>
  (control) => {
    const texts = control as FormRecord<LanguageTextsGroup>;
    for (const [languageCode, languageTexts] of Object.entries(texts.controls)) {
      const { name, description } = languageTexts.controls;
      const used = languageCode === defaultLanguage || Boolean(description.value);
      const missing = used && name.value === '';
      if (missing !== name.hasError('required')) {
        name.setErrors(missing ? { required: true } : null);
      }
    }
    return null;
  };

const languageTextsGroup = (formBuilder: NonNullableFormBuilder): LanguageTextsGroup =>
  formBuilder.group({
    name: ['', [Validators.maxLength(NAME_MAX_LENGTH)]],
    description: ['', [Validators.maxLength(DESCRIPTION_MAX_LENGTH)]],
  });

export const meetingPointFormGroup = (
  formBuilder: NonNullableFormBuilder,
  languages: ContentLanguage[],
) =>
  formBuilder.group({
    texts: formBuilder.record<LanguageTextsGroup>(
      Object.fromEntries(
        languages.map((language) => [language.code, languageTextsGroup(formBuilder)]),
      ),
      { validators: [requiresNameInUsedLanguages(defaultLanguageCode(languages))] },
    ),
    mapUrl: [
      '',
      [
        Validators.required,
        Validators.pattern(WEB_ADDRESS),
        Validators.maxLength(MAP_URL_MAX_LENGTH),
      ],
    ],
    images: formBuilder.control<readonly GalleryImage[]>([]),
  });

export type MeetingPointFormGroup = ReturnType<typeof meetingPointFormGroup>;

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
  value: MeetingPointFormValue & { id: string },
): UpdateMeetingPointRequest => ({ id: value.id, ...toCreateMeetingPointRequest(value) });

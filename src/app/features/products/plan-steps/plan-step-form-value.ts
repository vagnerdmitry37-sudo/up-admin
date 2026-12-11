import {
  FormControl,
  FormGroup,
  FormRecord,
  NonNullableFormBuilder,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import {
  CreatePlanStepRequest,
  ContentLanguage,
  PlanStep,
  UpdatePlanStepRequest,
} from '@core/api/models';
import { OpenngIcons } from '@openng/optimus-ui/api';
import { iconName } from '@shared/form-fields/icon-field/icon-options';
import { toTimeOfDay } from '@shared/form-fields/time-of-day';
import { defaultLanguageCode } from '@shared/language-texts-section/language-options';

type LocalizedText = Record<string, string>;

export interface PlanStepLanguageTexts {
  title: string;
  description: string;
}

export type PlanStepTexts = Record<string, PlanStepLanguageTexts>;

export interface PlanStepFormValue {
  icon: string;
  startTime: string | null;
  endTime: string | null;
  texts: PlanStepTexts;
}

const toPlanStepTexts = (step: PlanStep): PlanStepTexts => {
  const languageCodes = new Set([...Object.keys(step.title), ...Object.keys(step.description)]);
  return Object.fromEntries(
    [...languageCodes].map((languageCode) => [
      languageCode,
      {
        title: step.title[languageCode] ?? '',
        description: step.description[languageCode] ?? '',
      },
    ]),
  );
};

const toLocalizedText = (
  texts: PlanStepTexts,
  textOf: (languageTexts: PlanStepLanguageTexts) => string,
): LocalizedText =>
  Object.fromEntries(
    Object.entries(texts).flatMap(([languageCode, languageTexts]) => {
      const text = textOf(languageTexts);
      return text ? [[languageCode, text]] : [];
    }),
  );

export const toPlanStepFormValue = (step: PlanStep): PlanStepFormValue => ({
  icon: step.icon,
  startTime: step.startTime ? toTimeOfDay(step.startTime) : null,
  endTime: step.endTime ? toTimeOfDay(step.endTime) : null,
  texts: toPlanStepTexts(step),
});

export const toCreatePlanStepRequest = (value: PlanStepFormValue): CreatePlanStepRequest => ({
  icon: value.icon,
  startTime: value.startTime || null,
  endTime: value.endTime || null,
  title: toLocalizedText(value.texts, (texts) => texts.title),
  description: toLocalizedText(value.texts, (texts) => texts.description),
});

export const toUpdatePlanStepRequest = (
  value: PlanStepFormValue & { id: string },
): UpdatePlanStepRequest => ({
  id: value.id,
  ...toCreatePlanStepRequest(value),
});

interface PlanTimes {
  startTime: FormControl<string | null>;
  endTime: FormControl<string | null>;
}

type LanguageTextsGroup = FormGroup<{
  title: FormControl<string>;
  description: FormControl<string>;
}>;

const TITLE_MAX_LENGTH = 200;
const DESCRIPTION_MAX_LENGTH = 2000;

const requiresTitleInUsedLanguages =
  (defaultLanguageCode: string | undefined): ValidatorFn =>
  (control) => {
    const texts = control as FormRecord<LanguageTextsGroup>;
    for (const [languageCode, languageTexts] of Object.entries(texts.controls)) {
      const { title, description } = languageTexts.controls;
      const used = languageCode === defaultLanguageCode || Boolean(description.value);
      const missing = used && title.value === '';
      if (missing !== title.hasError('required')) {
        title.setErrors(missing ? { required: true } : null);
      }
    }
    return null;
  };

const endTimeError = (startTime: string | null, endTime: string | null) => {
  if (!endTime) return null;
  if (!startTime) return { startTimeMissing: true };
  return endTime > startTime ? null : { notAfterStartTime: true };
};

const requiresEndTimeAfterStartTime: ValidatorFn = (control) => {
  const { startTime, endTime } = (control as FormGroup<PlanTimes>).controls;
  endTime.setErrors(endTimeError(startTime.value, endTime.value));
  return null;
};

const languageTextsGroup = (formBuilder: NonNullableFormBuilder): LanguageTextsGroup =>
  formBuilder.group({
    title: ['', [Validators.maxLength(TITLE_MAX_LENGTH)]],
    description: ['', [Validators.maxLength(DESCRIPTION_MAX_LENGTH)]],
  });

export const planStepFormGroup = (
  formBuilder: NonNullableFormBuilder,
  languages: ContentLanguage[],
) =>
  formBuilder.group(
    {
      icon: formBuilder.control<string>(iconName(OpenngIcons.CIRCLE), Validators.required),
      startTime: formBuilder.control<string | null>(null),
      endTime: formBuilder.control<string | null>(null),
      texts: formBuilder.record<LanguageTextsGroup>(
        Object.fromEntries(
          languages.map((language) => [language.code, languageTextsGroup(formBuilder)]),
        ),
        { validators: [requiresTitleInUsedLanguages(defaultLanguageCode(languages))] },
      ),
    },
    { validators: [requiresEndTimeAfterStartTime] },
  );

export type PlanStepFormGroup = ReturnType<typeof planStepFormGroup>;

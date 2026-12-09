import { CreatePlanStepRequest, PlanStep, UpdatePlanStepRequest } from '@core/api/models';
import { EntityUpdate } from '@core/entity-api';
import { toTimeOfDay } from '@shared/form-fields/time-of-day';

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
  value: EntityUpdate<PlanStepFormValue>,
): UpdatePlanStepRequest => ({
  id: value.id,
  ...toCreatePlanStepRequest(value),
});

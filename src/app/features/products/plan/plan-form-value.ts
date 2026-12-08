import {
  CreateProductPlanStepRequest,
  ProductPlanStep,
  UpdateProductPlanStepRequest,
} from '@core/api/models';
import { EntityUpdate } from '@core/entity-api';
import { toTimeOfDay } from '@shared/form-fields/time-of-day';

type LocalizedText = Record<string, string>;

export interface PlanLanguageTexts {
  title: string;
  description: string;
}

export type PlanTexts = Record<string, PlanLanguageTexts>;

export interface PlanFormValue {
  icon: string;
  startTime: string | null;
  endTime: string | null;
  texts: PlanTexts;
}

const toPlanTexts = (step: ProductPlanStep): PlanTexts => {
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
  texts: PlanTexts,
  textOf: (languageTexts: PlanLanguageTexts) => string,
): LocalizedText =>
  Object.fromEntries(
    Object.entries(texts).flatMap(([languageCode, languageTexts]) => {
      const text = textOf(languageTexts);
      return text ? [[languageCode, text]] : [];
    }),
  );

export const toPlanFormValue = (step: ProductPlanStep): PlanFormValue => ({
  icon: step.icon,
  startTime: step.startTime ? toTimeOfDay(step.startTime) : null,
  endTime: step.endTime ? toTimeOfDay(step.endTime) : null,
  texts: toPlanTexts(step),
});

export const toCreatePlanRequest = (value: PlanFormValue): CreateProductPlanStepRequest => ({
  icon: value.icon,
  startTime: value.startTime || null,
  endTime: value.endTime || null,
  title: toLocalizedText(value.texts, (texts) => texts.title),
  description: toLocalizedText(value.texts, (texts) => texts.description),
});

export const toUpdatePlanRequest = (
  value: EntityUpdate<PlanFormValue>,
): UpdateProductPlanStepRequest => ({ id: value.id, ...toCreatePlanRequest(value) });

import {
  CreateProductPlanStepRequest,
  ProductPlanStep,
  UpdateProductPlanStepRequest,
} from '@core/api/models';
import { EntityUpdate } from '@core/entity-api';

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

const TIME_OF_DAY_LENGTH = 5;

const toTimeOfDay = (time: string | null) => time?.slice(0, TIME_OF_DAY_LENGTH) ?? null;

const toPlanStepTexts = (step: ProductPlanStep): PlanStepTexts => {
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

export const toPlanStepFormValue = (step: ProductPlanStep): PlanStepFormValue => ({
  icon: step.icon,
  startTime: toTimeOfDay(step.startTime),
  endTime: toTimeOfDay(step.endTime),
  texts: toPlanStepTexts(step),
});

export const toCreatePlanStepRequest = (
  value: PlanStepFormValue,
): CreateProductPlanStepRequest => ({
  icon: value.icon,
  startTime: value.startTime || null,
  endTime: value.endTime || null,
  title: toLocalizedText(value.texts, (texts) => texts.title),
  description: toLocalizedText(value.texts, (texts) => texts.description),
});

export const toUpdatePlanStepRequest = (
  value: EntityUpdate<PlanStepFormValue>,
): UpdateProductPlanStepRequest => ({ id: value.id, ...toCreatePlanStepRequest(value) });

import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import {
  CreatePlanStepRequest,
  LanguagesPageResponse,
  PlanStep,
  UpdatePlanStepRequest,
} from '@core/api/models';
import { EntityApi, EntityUpdate, entityApi } from '@core/entity-api';
import {
  PlanStepFormValue,
  toCreatePlanStepRequest,
  toUpdatePlanStepRequest,
} from './plan-step-form-value';

const MAX_LANGUAGES = 100;

@Injectable({ providedIn: 'root' })
export class PlanStepsService {
  private readonly apiClient = inject(ApiClient);

  forProduct = (
    productId: string,
  ): EntityApi<PlanStep, PlanStepFormValue, EntityUpdate<PlanStepFormValue>> => {
    const stepsApi = entityApi<PlanStep, CreatePlanStepRequest, UpdatePlanStepRequest>(
      this.apiClient,
      { url: `products/${productId}/plan-steps` },
    );
    return {
      ...stepsApi,
      create: (values) => stepsApi.create(values.map(toCreatePlanStepRequest)),
      update: (values) => stepsApi.update(values.map(toUpdatePlanStepRequest)),
    };
  };

  languages = () =>
    this.apiClient.resource<LanguagesPageResponse>(() => `languages?rows=${MAX_LANGUAGES}`);
}

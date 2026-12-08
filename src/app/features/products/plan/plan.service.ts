import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import {
  CreateProductPlanStepRequest,
  LanguagesPageResponse,
  ProductPlanStep,
  UpdateProductPlanStepRequest,
} from '@core/api/models';
import { EntityApi, EntityUpdate, entityApi } from '@core/entity-api';
import { PlanFormValue, toCreatePlanRequest, toUpdatePlanRequest } from './plan-form-value';

const MAX_LANGUAGES = 100;

@Injectable({ providedIn: 'root' })
export class PlanService {
  private readonly apiClient = inject(ApiClient);

  forProduct = (
    productId: string,
  ): EntityApi<ProductPlanStep, PlanFormValue, EntityUpdate<PlanFormValue>> => {
    const stepsApi = entityApi<
      ProductPlanStep,
      CreateProductPlanStepRequest,
      UpdateProductPlanStepRequest
    >(this.apiClient, { url: `products/${productId}/plan-steps`, entity: 'plan-step' });
    return {
      ...stepsApi,
      create: (values) => stepsApi.create(values.map(toCreatePlanRequest)),
      update: (values) => stepsApi.update(values.map(toUpdatePlanRequest)),
    };
  };

  languages = () =>
    this.apiClient.resource<LanguagesPageResponse>(() => `languages?rows=${MAX_LANGUAGES}`);
}

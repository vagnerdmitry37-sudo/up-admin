import { Injectable, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { LanguagesPageResponse, PlanStep } from '@core/api/models';
import { failureSummaries } from '@core/request-error';
import { RowsPage } from '@shared/data-table/lazy-rows';
import { firstValueFrom, map } from 'rxjs';
import {
  PlanStepFormValue,
  toCreatePlanStepRequest,
  toUpdatePlanStepRequest,
} from './plan-step-form-value';

const MAX_LANGUAGES = 100;

const stepsUrl = (productId: string) => `products/${productId}/plan-steps`;

@Injectable({ providedIn: 'root' })
export class PlanStepsService {
  private readonly apiClient = inject(ApiClient);

  list = (productId: string, first: number, rows: number) =>
    this.apiClient.get<RowsPage<PlanStep>>(stepsUrl(productId), {
      params: { first, rows },
      failureSummary: failureSummaries.load,
      pageData: true,
    });

  get = (productId: string, stepId: string) =>
    this.apiClient
      .get<PlanStep[]>(`${stepsUrl(productId)}/by-ids`, {
        params: { ids: [stepId] },
        failureSummary: failureSummaries.load,
        pageData: true,
      })
      .pipe(map(([step]) => step));

  create = (productId: string, value: PlanStepFormValue) =>
    firstValueFrom(
      this.apiClient.post<PlanStep[]>(stepsUrl(productId), [toCreatePlanStepRequest(value)], {
        failureSummary: failureSummaries.save,
      }),
    ).then(([step]) => step);

  update = (productId: string, value: PlanStepFormValue & { id: string }) =>
    firstValueFrom(
      this.apiClient.put<PlanStep[]>(stepsUrl(productId), [toUpdatePlanStepRequest(value)], {
        failureSummary: failureSummaries.save,
      }),
    ).then(([step]) => step);

  delete = (productId: string, stepId: string) =>
    firstValueFrom(
      this.apiClient.delete<void>(stepsUrl(productId), {
        params: { ids: [stepId] },
        failureSummary: failureSummaries.delete,
      }),
    );

  move = (productId: string, stepId: string, targetId: string) =>
    firstValueFrom(
      this.apiClient.put<void>(
        `${stepsUrl(productId)}/order`,
        { id: stepId, targetId },
        { failureSummary: failureSummaries.reorder },
      ),
    );

  languages = () =>
    this.apiClient.resource<LanguagesPageResponse>(() => `languages?rows=${MAX_LANGUAGES}`);
}

import { HttpErrorResponse } from '@angular/common/http';
import { ProblemDetails } from '@core/api/models';
import { TextKey } from '@core/interface-language/interface-texts';
import { translateText } from '@core/interface-language/translate';

interface ValidationProblem extends ProblemDetails {
  errors?: Record<string, string[]>;
}

const problemDetails = (error: HttpErrorResponse): ValidationProblem | null =>
  typeof error.error === 'object' ? error.error : null;

const firstValidationMessage = (problem: ValidationProblem | null) =>
  Object.values(problem?.errors ?? {}).flat()[0];

export const requestErrorDetail = (error: HttpErrorResponse): string => {
  if (error.status === 0) return translateText('errors.noConnection');
  const problem = problemDetails(error);
  return (
    problem?.detail?.trim() || firstValidationMessage(problem) || translateText('errors.server')
  );
};

export const failureSummaries = {
  load: 'errors.load',
  save: 'errors.save',
  copy: 'errors.copy',
  delete: 'errors.delete',
  reorder: 'errors.reorder',
  sendEmail: 'errors.sendEmail',
} as const satisfies Record<string, TextKey>;

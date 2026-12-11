import { HttpErrorResponse } from '@angular/common/http';
import { ProblemDetails } from '@core/api/models';

const NO_CONNECTION = 'No connection to the server.';
const SERVER_FAILURE = 'The server could not complete the request. Please try again.';

interface ValidationProblem extends ProblemDetails {
  errors?: Record<string, string[]>;
}

const problemDetails = (error: HttpErrorResponse): ValidationProblem | null =>
  typeof error.error === 'object' ? error.error : null;

const firstValidationMessage = (problem: ValidationProblem | null) =>
  Object.values(problem?.errors ?? {}).flat()[0];

export const requestErrorDetail = (error: HttpErrorResponse): string => {
  if (error.status === 0) return NO_CONNECTION;
  const problem = problemDetails(error);
  return problem?.detail?.trim() || firstValidationMessage(problem) || SERVER_FAILURE;
};

export const failureSummaries = {
  load: "Couldn't load data",
  save: 'Save failed',
  copy: 'Copy failed',
  delete: 'Delete failed',
  reorder: 'Reorder failed',
  invite: "Couldn't create the invitation link",
} as const;

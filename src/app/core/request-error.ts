import { HttpErrorResponse } from '@angular/common/http';
import { ProblemDetails } from '@core/api/models';

const NO_CONNECTION = 'No connection to the server.';
const SERVER_FAILURE = 'The server could not complete the request. Please try again.';

const problemDetails = (error: HttpErrorResponse): ProblemDetails | null =>
  typeof error.error === 'object' ? error.error : null;

export const requestErrorDetail = (error: HttpErrorResponse): string =>
  error.status === 0 ? NO_CONNECTION : problemDetails(error)?.detail?.trim() || SERVER_FAILURE;

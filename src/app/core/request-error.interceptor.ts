import {
  HttpContextToken,
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpStatusCode,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { API_BASE_URL } from '@core/api-base-url';
import { AppMessageService } from '@core/app-message.service';
import { TextKey } from '@core/interface-language/interface-texts';
import { requestErrorDetail } from '@core/request-error';
import { tap } from 'rxjs';

export const FAILURE_SUMMARY = new HttpContextToken<TextKey>(() => 'errors.request');

export const requestErrorInterceptor: HttpInterceptorFn = (request, next) => {
  const appMessageService = inject(AppMessageService);
  const authUrl = `${inject(API_BASE_URL)}/auth/`;
  const isReported = (error: unknown): error is HttpErrorResponse =>
    error instanceof HttpErrorResponse &&
    error.status !== HttpStatusCode.Unauthorized &&
    !request.url.startsWith(authUrl);

  return next(request).pipe(
    tap({
      error: (error: unknown) => {
        if (isReported(error)) {
          appMessageService.error(request.context.get(FAILURE_SUMMARY), requestErrorDetail(error));
        }
      },
    }),
  );
};

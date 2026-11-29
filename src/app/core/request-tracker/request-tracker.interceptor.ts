import { HttpContextToken, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { RequestTracker } from '@core/request-tracker/request-tracker';
import { TrackedRequest } from '@core/request-tracker/tracked-request';

export const TRACKED_REQUEST = new HttpContextToken<TrackedRequest | undefined>(() => undefined);

export const requestTrackerInterceptor: HttpInterceptorFn = (request, next) =>
  next(request).pipe(
    inject(RequestTracker).record(request.url, request.context.get(TRACKED_REQUEST)),
  );

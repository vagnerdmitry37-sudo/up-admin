import { HttpContextToken, HttpInterceptorFn } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { defer, finalize, tap } from 'rxjs';

export const PAGE_DATA = new HttpContextToken<boolean>(() => false);

@Injectable({ providedIn: 'root' })
export class PageLoading {
  private running = signal(0);
  private latestFailure = signal<unknown>(null);

  isLoading = computed(() => this.running() > 0);
  failure = this.latestFailure.asReadonly();

  start = () => this.running.update((count) => count + 1);
  finish = () => this.running.update((count) => count - 1);
  fail = (error: unknown) => this.latestFailure.set(error);
}

export const pageLoadingInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.context.get(PAGE_DATA)) {
    return next(request);
  }
  const pageLoading = inject(PageLoading);
  return defer(() => {
    pageLoading.start();
    return next(request).pipe(tap({ error: pageLoading.fail }), finalize(pageLoading.finish));
  });
};

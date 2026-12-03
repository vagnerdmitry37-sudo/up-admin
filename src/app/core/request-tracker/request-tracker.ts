import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { Injectable, Signal, computed, inject, signal } from '@angular/core';
import { API_BASE_URL } from '@core/api-base-url';
import { AppMessageService } from '@core/app-message.service';
import { requestErrorDetail } from '@core/request-error';
import {
  EntityName,
  RequestOperation,
  RequestState,
  TrackedRequest,
  sameRequest,
} from '@core/request-tracker/tracked-request';
import { Observable, defer, finalize, tap } from 'rxjs';

const FAILURE_SUMMARIES: Record<RequestOperation, string> = {
  list: "Couldn't load data",
  get: "Couldn't load data",
  delete: 'Delete failed',
  save: 'Save failed',
  reorder: 'Reorder failed',
};

const UNTRACKED_FAILURE_SUMMARY = 'Request failed';

interface FailedRequest {
  readonly request: TrackedRequest;
  readonly error: HttpErrorResponse;
}

@Injectable({ providedIn: 'root' })
export class RequestTracker {
  private readonly appMessageService = inject(AppMessageService);
  private readonly authUrl = `${inject(API_BASE_URL)}/auth/`;
  private readonly running = signal<readonly TrackedRequest[]>([]);
  private readonly failures = signal<readonly FailedRequest[]>([]);

  track(entity: EntityName, operation: RequestOperation): Signal<RequestState> {
    const request: TrackedRequest = { entity, operation };
    return computed(() => ({
      loading: this.running().some((each) => sameRequest(each, request)),
      error:
        this.failures().find((failure) => sameRequest(failure.request, request))?.error ?? null,
    }));
  }

  record(url: string, request?: TrackedRequest) {
    return <T>(source: Observable<T>): Observable<T> =>
      defer(() => {
        const entry = request && this.start(request);
        return source.pipe(
          tap({ error: (error: unknown) => this.fail(url, request, error) }),
          finalize(() => entry && this.finish(entry)),
        );
      });
  }

  private start(request: TrackedRequest): TrackedRequest {
    const entry: TrackedRequest = { ...request };
    this.running.update((running) => [...running, entry]);
    this.clearError(request);
    return entry;
  }

  private readonly finish = (entry: TrackedRequest) =>
    this.running.update((running) => running.filter((each) => each !== entry));

  private fail(url: string, request: TrackedRequest | undefined, error: unknown): void {
    if (!(error instanceof HttpErrorResponse)) {
      return;
    }
    if (request) {
      this.failures.update((failures) => [
        ...failures.filter((failure) => !sameRequest(failure.request, request)),
        { request, error },
      ]);
    }
    this.report(
      url,
      request ? FAILURE_SUMMARIES[request.operation] : UNTRACKED_FAILURE_SUMMARY,
      error,
    );
  }

  private report(url: string, summary: string, error: HttpErrorResponse): void {
    if (error.status !== HttpStatusCode.Unauthorized && !url.startsWith(this.authUrl)) {
      this.appMessageService.error(summary, requestErrorDetail(error));
    }
  }

  private clearError(request: TrackedRequest): void {
    if (this.failures().some((failure) => sameRequest(failure.request, request))) {
      this.failures.update((failures) =>
        failures.filter((failure) => !sameRequest(failure.request, request)),
      );
    }
  }
}

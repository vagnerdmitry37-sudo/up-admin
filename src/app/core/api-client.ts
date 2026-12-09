import { HttpClient, HttpContext, HttpParams, httpResource } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@core/api-base-url';
import { PAGE_DATA } from '@core/page-loading';
import { FAILURE_SUMMARY } from '@core/request-error.interceptor';

type ParamValue = string | number | boolean;

export interface ApiRequestOptions {
  readonly params?: HttpParams | Record<string, ParamValue | readonly ParamValue[]>;
  readonly failureSummary?: string;
  readonly pageData?: boolean;
}

const httpContext = (options?: ApiRequestOptions) => {
  const context = new HttpContext().set(PAGE_DATA, Boolean(options?.pageData));
  return options?.failureSummary ? context.set(FAILURE_SUMMARY, options.failureSummary) : context;
};

const httpOptions = (options?: ApiRequestOptions) => ({
  params: options?.params,
  context: httpContext(options),
});

@Injectable({ providedIn: 'root' })
export class ApiClient {
  private readonly httpClient = inject(HttpClient);
  private readonly apiBaseUrl = inject(API_BASE_URL);

  private readonly apiUrl = (path: string) => `${this.apiBaseUrl}/${path}`;

  readonly get = <T>(path: string, options?: ApiRequestOptions) =>
    this.httpClient.get<T>(this.apiUrl(path), httpOptions(options));

  readonly post = <T>(path: string, body: unknown, options?: ApiRequestOptions) =>
    this.httpClient.post<T>(this.apiUrl(path), body, httpOptions(options));

  readonly put = <T>(path: string, body: unknown, options?: ApiRequestOptions) =>
    this.httpClient.put<T>(this.apiUrl(path), body, httpOptions(options));

  readonly delete = <T>(path: string, options?: ApiRequestOptions) =>
    this.httpClient.delete<T>(this.apiUrl(path), httpOptions(options));

  readonly resource = <T>(path: () => string, options?: ApiRequestOptions) =>
    httpResource<T>(() => ({ url: this.apiUrl(path()), context: httpContext(options) }));
}

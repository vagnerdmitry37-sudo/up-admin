import { HttpClient, HttpContext, HttpParams, httpResource } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@core/api-base-url';
import { TextKey } from '@core/interface-language/interface-texts';
import { PAGE_DATA } from '@core/page-loading';
import { FAILURE_SUMMARY } from '@core/request-error.interceptor';

type ParamValue = string | number | boolean;

export interface ApiRequestOptions {
  params?: HttpParams | Record<string, ParamValue | readonly ParamValue[]>;
  failureSummary?: TextKey;
  pageData?: boolean;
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
  private httpClient = inject(HttpClient);
  private apiBaseUrl = inject(API_BASE_URL);

  private apiUrl = (path: string) => `${this.apiBaseUrl}/${path}`;

  get = <T>(path: string, options?: ApiRequestOptions) =>
    this.httpClient.get<T>(this.apiUrl(path), httpOptions(options));

  post = <T>(path: string, body: unknown, options?: ApiRequestOptions) =>
    this.httpClient.post<T>(this.apiUrl(path), body, httpOptions(options));

  put = <T>(path: string, body: unknown, options?: ApiRequestOptions) =>
    this.httpClient.put<T>(this.apiUrl(path), body, httpOptions(options));

  delete = <T>(path: string, options?: ApiRequestOptions) =>
    this.httpClient.delete<T>(this.apiUrl(path), httpOptions(options));

  resource = <T>(path: () => string, options?: ApiRequestOptions) =>
    httpResource<T>(() => ({ url: this.apiUrl(path()), context: httpContext(options) }));
}

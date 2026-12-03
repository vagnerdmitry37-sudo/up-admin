import { HttpClient, HttpContext, HttpParams, httpResource } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@core/api-base-url';
import { TrackedRequest } from '@core/request-tracker/tracked-request';
import { TRACKED_REQUEST } from '@core/request-tracker/request-tracker.interceptor';

type ParamValue = string | number | boolean;

export interface ApiRequestOptions {
  readonly params?: HttpParams | Record<string, ParamValue | readonly ParamValue[]>;
  readonly track?: TrackedRequest;
}

const httpOptions = (options?: ApiRequestOptions) => {
  return {
    params: options?.params,
    context: new HttpContext().set(TRACKED_REQUEST, options?.track),
  };
};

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

  readonly resource = <T>(path: () => string) => httpResource<T>(() => this.apiUrl(path()));
}

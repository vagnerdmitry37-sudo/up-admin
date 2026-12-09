import { Observable, firstValueFrom } from 'rxjs';
import { ApiClient } from './api-client';
import { failureSummaries } from './request-error';

export type EntityUpdate<V> = V & { id: string };

export interface EntityListPage<L> {
  items: L[];
  totalRecords: number;
}

export interface EntityListApi<L> {
  readonly list: (first: number, rows: number) => Observable<EntityListPage<L>>;
  readonly delete: (ids: string[]) => Promise<void>;
  readonly move: (id: string, targetId: string) => Promise<void>;
}

export interface EntityEditApi<T, C, U> {
  readonly get: (ids: string[]) => Observable<T[]>;
  readonly create: (requests: C[]) => Promise<T[]>;
  readonly update: (requests: U[]) => Promise<T[]>;
}

export interface EntityApi<T, C, U, L = T> extends EntityListApi<L>, EntityEditApi<T, C, U> {}

export const entityApi = <T, C, U, L = T>(
  apiClient: ApiClient,
  { url }: { url: string },
): EntityApi<T, C, U, L> => {
  return {
    list: (first, rows) =>
      apiClient.get<EntityListPage<L>>(url, {
        params: { first, rows },
        failureSummary: failureSummaries.load,
        pageData: true,
      }),
    get: (ids) =>
      apiClient.get<T[]>(`${url}/by-ids`, {
        params: { ids },
        failureSummary: failureSummaries.load,
        pageData: true,
      }),
    create: (requests) =>
      firstValueFrom(apiClient.post<T[]>(url, requests, { failureSummary: failureSummaries.save })),
    update: (requests) =>
      firstValueFrom(apiClient.put<T[]>(url, requests, { failureSummary: failureSummaries.save })),
    delete: (ids) =>
      firstValueFrom(
        apiClient.delete<void>(url, { params: { ids }, failureSummary: failureSummaries.delete }),
      ),
    move: (id, targetId) =>
      firstValueFrom(
        apiClient.put<void>(
          `${url}/order`,
          { id, targetId },
          { failureSummary: failureSummaries.reorder },
        ),
      ),
  };
};

import { Observable, firstValueFrom } from 'rxjs';
import { ApiClient } from './api-client';
import { EntityName, RequestOperation, TrackedRequest } from './request-tracker/tracked-request';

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
  { entity, url }: { entity: EntityName; url: string },
): EntityApi<T, C, U, L> => {
  const track = (operation: RequestOperation): TrackedRequest => ({ entity, operation });

  return {
    list: (first, rows) =>
      apiClient.get<EntityListPage<L>>(url, { params: { first, rows }, track: track('list') }),
    get: (ids) => apiClient.get<T[]>(`${url}/by-ids`, { params: { ids }, track: track('get') }),
    create: (requests) =>
      firstValueFrom(apiClient.post<T[]>(url, requests, { track: track('save') })),
    update: (requests) =>
      firstValueFrom(apiClient.put<T[]>(url, requests, { track: track('save') })),
    delete: (ids) =>
      firstValueFrom(apiClient.delete<void>(url, { params: { ids }, track: track('delete') })),
    move: (id, targetId) =>
      firstValueFrom(
        apiClient.put<void>(`${url}/order`, { id, targetId }, { track: track('reorder') }),
      ),
  };
};

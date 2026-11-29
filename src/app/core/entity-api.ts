import { Observable, firstValueFrom } from 'rxjs';
import { ApiClient } from './api-client';
import { EntityName, RequestOperation, TrackedRequest } from './request-tracker/tracked-request';

export type EntityPatch<T> = Partial<T> & { id: string };

export interface EntityListPage<L> {
  items: L[];
  totalRecords: number;
}

export interface EntityListApi<L> {
  readonly list: (first: number, rows: number) => Observable<EntityListPage<L>>;
  readonly delete: (ids: string[]) => Promise<void>;
}

export interface EntityEditApi<T, C, U> {
  readonly get: (ids: string[]) => Observable<T[]>;
  readonly create: (requests: C[]) => Promise<EntityPatch<T>[]>;
  readonly update: (requests: U[]) => Promise<EntityPatch<T>[]>;
}

export interface EntityApi<T, C, U, L = T> extends EntityListApi<L>, EntityEditApi<T, C, U> {}

export const entityApi = <T, C, U, L = T>(
  apiClient: ApiClient,
  url: string,
  entity: EntityName,
): EntityApi<T, C, U, L> => {
  const track = (operation: RequestOperation): TrackedRequest => ({ entity, operation });

  return {
    list: (first, rows) =>
      apiClient.get<EntityListPage<L>>(url, { params: { first, rows }, track: track('list') }),
    get: (ids) => apiClient.get<T[]>(`${url}/by-ids`, { params: { ids }, track: track('get') }),
    create: (requests) =>
      firstValueFrom(apiClient.post<EntityPatch<T>[]>(url, requests, { track: track('save') })),
    update: (requests) =>
      firstValueFrom(apiClient.put<EntityPatch<T>[]>(url, requests, { track: track('save') })),
    delete: (ids) =>
      firstValueFrom(apiClient.delete<void>(url, { params: { ids }, track: track('delete') })),
  };
};

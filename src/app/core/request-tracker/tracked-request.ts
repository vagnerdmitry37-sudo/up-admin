import { HttpErrorResponse } from '@angular/common/http';

export const ENTITY_NAMES = [
  'product',
  'order',
  'customer',
  'currency',
  'language',
  'meeting-point',
  'vehicle',
  'setting',
  'image',
  'item',
  'plan-step',
  'mvp-schedule',
] as const;

export type EntityName = (typeof ENTITY_NAMES)[number];

export type RequestOperation = 'list' | 'get' | 'delete' | 'save' | 'reorder';

export interface TrackedRequest {
  readonly entity: EntityName;
  readonly operation: RequestOperation;
}

export interface RequestState {
  readonly loading: boolean;
  readonly error: HttpErrorResponse | null;
}

export const sameRequest = (a: TrackedRequest, b: TrackedRequest) =>
  a.entity === b.entity && a.operation === b.operation;

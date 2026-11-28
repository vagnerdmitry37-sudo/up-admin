import { inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ENTITY_NAMES, EntityName } from '@core/request-tracker/tracked-request';

const isEntityName = (value: unknown): value is EntityName =>
  ENTITY_NAMES.some((name) => name === value);

export const injectRouteEntity = (): EntityName => {
  const entity: unknown = inject(ActivatedRoute).snapshot.data['entity'];
  if (!isEntityName(entity)) {
    throw new Error('Route has no entity');
  }
  return entity;
};

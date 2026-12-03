import { ResourceRef, Signal, computed } from '@angular/core';
import { EntityListApi, EntityListPage } from '@core/entity-api';
import { NEVER, of, throwError } from 'rxjs';

export const loadedListApi = <T>(
  loaded: ResourceRef<EntityListPage<T> | undefined>,
  changes: Pick<EntityListApi<T>, 'delete' | 'move'>,
): Signal<EntityListApi<T>> =>
  computed(() => {
    const error = loaded.error();
    const items = loaded.hasValue() && !loaded.isLoading() ? loaded.value().items : undefined;
    const list: EntityListApi<T>['list'] = (first, rows) => {
      if (error) {
        return throwError(() => error);
      }
      if (!items) {
        return NEVER;
      }
      return of({ items: items.slice(first, first + rows), totalRecords: items.length });
    };
    return { list, delete: changes.delete, move: changes.move };
  });

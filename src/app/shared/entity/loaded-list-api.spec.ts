import { ResourceRef, signal } from '@angular/core';
import { EntityListPage } from '@core/entity-api';
import { firstValueFrom } from 'rxjs';
import { loadedListApi } from './loaded-list-api';

const fakeResource = (state: {
  value?: EntityListPage<string>;
  isLoading?: boolean;
  error?: Error;
}) => {
  const value = signal(state.value);
  return {
    value,
    hasValue: () => value() !== undefined,
    isLoading: signal(state.isLoading ?? false),
    error: signal(state.error),
  } as unknown as ResourceRef<EntityListPage<string> | undefined>;
};

const deleteEntities = () => Promise.resolve();

describe('loadedListApi', () => {
  it('pages the loaded items', async () => {
    const api = loadedListApi(
      fakeResource({ value: { items: ['a', 'b', 'c', 'd', 'e'], totalRecords: 5 } }),
      deleteEntities,
    );

    expect(await firstValueFrom(api().list(2, 2))).toEqual({ items: ['c', 'd'], totalRecords: 5 });
  });

  it('waits while the items are loading', () => {
    const api = loadedListApi(
      fakeResource({ value: { items: ['a'], totalRecords: 1 }, isLoading: true }),
      deleteEntities,
    );
    const received = vi.fn();

    api().list(0, 10).subscribe({ next: received, error: received, complete: received });

    expect(received).not.toHaveBeenCalled();
  });

  it('fails when loading failed', async () => {
    const error = new Error('No connection');
    const api = loadedListApi(fakeResource({ error }), deleteEntities);

    await expect(firstValueFrom(api().list(0, 10))).rejects.toBe(error);
  });
});

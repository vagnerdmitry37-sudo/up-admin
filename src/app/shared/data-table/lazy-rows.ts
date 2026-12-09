import {
  DestroyRef,
  Signal,
  assertInInjectionContext,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { Observable, Subject, finalize, takeUntil } from 'rxjs';
import { TableRange } from './data-table';

export interface RowsPage<T> {
  items: T[];
  totalRecords: number;
}

export type RowsPageLoader<T> = (first: number, rows: number) => Observable<RowsPage<T>>;

export interface LazyRowsOptions<T> {
  loadPage: () => RowsPageLoader<T>;
  onFirstPageError: () => void;
}

export interface LazyRows<T> {
  rows: Signal<(T | undefined)[] | undefined>;
  empty: Signal<boolean>;
  isLoading: Signal<boolean>;
  load: (range: TableRange) => void;
  reload: () => void;
}

const FIRST_PAGE: TableRange = { first: 0, rows: 50 };

export const lazyRows = <T>(loadPage: () => RowsPageLoader<T>): LazyRows<T> => {
  assertInInjectionContext(lazyRows);

  const rows = signal<(T | undefined)[] | undefined>(undefined);
  const firstPageFailed = signal(false);
  const pendingRows = new Set<number>();
  const reloads = new Subject<void>();
  const loadingPages = signal(0);

  inject(DestroyRef).onDestroy(() => reloads.next());

  const missingRange = (range: TableRange): TableRange | undefined => {
    const current = rows();
    const length = current ? Math.min(range.rows, current.length - range.first) : range.rows;
    const isAvailable = Array.from(
      { length: Math.max(length, 0) },
      (_, offset) =>
        Boolean(current?.[range.first + offset]) || pendingRows.has(range.first + offset),
    );
    const start = isAvailable.indexOf(false);
    if (start === -1) return;
    return { first: range.first + start, rows: isAvailable.lastIndexOf(false) - start + 1 };
  };

  const fetch = (missing: TableRange, replacesRows: boolean) => {
    const indexes = Array.from({ length: missing.rows }, (_, offset) => missing.first + offset);
    indexes.forEach((index) => pendingRows.add(index));
    loadingPages.update((count) => count + 1);
    untracked(loadPage)(missing.first, missing.rows)
      .pipe(
        finalize(() => {
          indexes.forEach((index) => pendingRows.delete(index));
          loadingPages.update((count) => count - 1);
        }),
        takeUntil(reloads),
      )
      .subscribe({
        next: (page) =>
          rows.update((loaded = []) => {
            const current = replacesRows ? [] : loaded;
            const next = Array.from({ length: page.totalRecords }, (_, index) => current[index]);
            next.splice(missing.first, page.items.length, ...page.items);
            return next;
          }),
        error: () => {
          if (replacesRows || rows() === undefined) {
            firstPageFailed.set(true);
            rows.set([]);
          }
        },
      });
  };

  const load = (range: TableRange) => {
    const missing = missingRange(range);
    if (missing) fetch(missing, false);
  };

  const reload = () => {
    reloads.next();
    firstPageFailed.set(false);
    fetch(FIRST_PAGE, true);
  };

  effect(() => {
    loadPage();
    untracked(reload);
  });

  return {
    rows: rows.asReadonly(),
    empty: computed(() => rows()?.length === 0 && !firstPageFailed()),
    isLoading: computed(() => loadingPages() > 0),
    load,
    reload,
  };
};

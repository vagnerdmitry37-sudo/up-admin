import { computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, PRIMARY_OUTLET, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs';

const PRODUCT_PAGES = ['details', 'plan-steps', 'schedule'];

export interface ProductPage {
  page: string;
  id?: string;
}

export const productPage = () => {
  const router = inject(Router);
  const url = toSignal(
    router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(undefined),
      map(() => router.parseUrl(router.url)),
    ),
    { requireSync: true },
  );
  return computed((): ProductPage | undefined => {
    const current = url();
    const [section, page] =
      current.root.children[PRIMARY_OUTLET]?.segments.map((segment) => segment.path) ?? [];
    if (section !== 'products' || !page || !PRODUCT_PAGES.includes(page)) return;
    const id: unknown = current.queryParams['id'];
    return { page, id: typeof id === 'string' ? id : undefined };
  });
};

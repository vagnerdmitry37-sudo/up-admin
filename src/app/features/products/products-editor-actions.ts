import { computed, inject, provideEnvironmentInitializer } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, PRIMARY_OUTLET, Router } from '@angular/router';
import { ActionService } from '@shared/actions/action.service';
import { filter, map, startWith } from 'rxjs';

const PRODUCT_PAGES = ['details', 'plan-steps', 'schedule'];

export const provideProductsEditorActions = () =>
  provideEnvironmentInitializer(() => {
    const router = inject(Router);
    const url = toSignal(
      router.events.pipe(
        filter((event) => event instanceof NavigationEnd),
        startWith(undefined),
        map(() => router.parseUrl(router.url)),
      ),
      { requireSync: true },
    );
    const productId = computed(() => {
      const current = url();
      const [section, page] =
        current.root.children[PRIMARY_OUTLET]?.segments.map((segment) => segment.path) ?? [];
      const id: unknown = current.queryParams['id'];
      const onProductPage = section === 'products' && PRODUCT_PAGES.includes(page ?? '');
      return onProductPage && typeof id === 'string' ? id : undefined;
    });
    const linkTo = (page: string, id: string) => () =>
      router.createUrlTree(['/products', page], { queryParams: { id } });

    inject(ActionService).register(() => {
      const id = productId();
      if (!id) return;
      return {
        details: { link: linkTo('details', id) },
        plan: { link: linkTo('plan-steps', id) },
        schedule: { link: linkTo('schedule', id) },
      };
    });
  });

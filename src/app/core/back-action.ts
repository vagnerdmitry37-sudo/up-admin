import { computed, inject, provideAppInitializer } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Params, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { ActionService } from '@shared/actions/action.service';

const titledRoutes = (root: ActivatedRoute): ActivatedRoute[] => {
  const routes: ActivatedRoute[] = [];
  for (let route: ActivatedRoute | null = root; route; route = route.firstChild) {
    if (typeof route.routeConfig?.title === 'string') routes.push(route);
  }
  return routes;
};

export type UpQueryParams = (queryParams: Params) => Params;

const upQueryParamsOf = (route: ActivatedRoute): Params | undefined => {
  const upQueryParams: unknown = route.snapshot.data['upQueryParams'];
  return typeof upQueryParams === 'function'
    ? (upQueryParams as UpQueryParams)(route.snapshot.queryParams)
    : undefined;
};

export const navigateUp = (router: Router, route: ActivatedRoute, replaceUrl = false) =>
  router.navigate(['..'], {
    relativeTo: route,
    queryParams: upQueryParamsOf(route),
    replaceUrl,
  });

export const provideBackAction = () =>
  provideAppInitializer(() => {
    const router = inject(Router);
    const routes = toSignal(
      router.events.pipe(
        filter((event) => event instanceof NavigationEnd),
        startWith(undefined),
        map(() => titledRoutes(router.routerState.root)),
      ),
      { requireSync: true },
    );
    const back = computed(() => {
      const current = routes();
      const deepest = current.at(-1);
      return current.length > 1 && deepest ? { run: () => navigateUp(router, deepest) } : null;
    });
    inject(ActionService).register(() => ({ back: back() }));
  });

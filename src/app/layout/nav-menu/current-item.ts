import { computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationStart, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { NavItem } from './nav-items';

export const currentItem = (router: Router, items: NavItem[]) => {
  const currentUrl = toSignal(
    router.events.pipe(
      filter((event) => event instanceof NavigationStart),
      map((event) => event.url),
    ),
    { initialValue: router.url },
  );

  return computed(() => items.find((item) => currentUrl().startsWith(item.routerLink)));
};

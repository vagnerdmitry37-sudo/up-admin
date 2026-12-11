import { Router } from '@angular/router';
import { TextKey } from '@core/interface-language/interface-texts';

export interface NavItem {
  label: TextKey;
  icon: string;
  routerLink: string;
}

export const navItems = (router: Router): NavItem[] =>
  router.config
    .flatMap((route) => route.children ?? [])
    .filter((route) => route.data?.['menu'] === true)
    .map((route) => ({
      label: route.title as TextKey,
      icon: route.data?.['icon'],
      routerLink: `/${route.path}`,
    }));

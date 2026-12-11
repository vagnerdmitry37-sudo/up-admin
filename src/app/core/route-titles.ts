import { ActivatedRouteSnapshot } from '@angular/router';
import { TextKey } from '@core/interface-language/interface-texts';

export const routeTitles = (root: ActivatedRouteSnapshot): TextKey[] => {
  const titles: TextKey[] = [];
  for (let route: ActivatedRouteSnapshot | null = root; route; route = route.firstChild) {
    const ownTitle = route.routeConfig?.title;
    if (typeof ownTitle === 'string') titles.push(ownTitle as TextKey);
  }
  return titles;
};

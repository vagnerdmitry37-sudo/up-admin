import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { PAGE_DATA_KEY, PageData, PageRecord } from '@core/page-data';
import { MenuItem } from '@openng/optimus-ui/api';
import { Breadcrumb } from '@openng/optimus-ui/breadcrumb';
import { filter, map, startWith } from 'rxjs';

interface TitledLevel {
  title: string;
  link: string;
}

interface PageLocation {
  levels: TitledLevel[];
  record?: PageRecord;
}

const pageLocation = (root: ActivatedRouteSnapshot): PageLocation => {
  const levels: TitledLevel[] = [];
  let record: PageRecord | undefined;
  for (let route: ActivatedRouteSnapshot | null = root; route; route = route.firstChild) {
    const page = route.data[PAGE_DATA_KEY] as PageData | undefined;
    record = page?.record ?? record;
    const title = route.routeConfig?.title;
    if (typeof title !== 'string') continue;
    const path = route.pathFromRoot.flatMap((level) => level.url.map((segment) => segment.path));
    levels.push({ title, link: `/${path.join('/')}` });
  }
  return { levels, record };
};

@Component({
  selector: 'app-page-header',
  imports: [Breadcrumb],
  templateUrl: './page-header.html',
  styleUrl: './page-header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageHeader {
  private router = inject(Router);

  location = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(undefined),
      map(() => pageLocation(this.router.routerState.snapshot.root)),
    ),
    { requireSync: true },
  );

  trail = computed(() => {
    const { levels, record } = this.location();
    const [entity, , ...pages] = levels;
    if (!record || !entity) return [];
    const items: MenuItem[] = [
      { label: entity.title, routerLink: entity.link },
      {
        label: record.label,
        routerLink: record.link,
        queryParams: record.queryParams,
        tooltipOptions: { tooltipLabel: record.label, tooltipPosition: 'bottom' },
        style: { minWidth: 0 },
        linkStyle: { minWidth: 0 },
        labelStyle: { overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' },
      },
      ...pages.map((page): MenuItem => ({
        label: page.title,
        routerLink: page.link,
        queryParams: record.queryParams,
      })),
    ];
    return items.map((item, index) => (index === items.length - 1 ? { label: item.label } : item));
  });
}

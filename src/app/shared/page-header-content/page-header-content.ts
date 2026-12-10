import { DestroyRef, Directive, Injectable, TemplateRef, inject, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class PageHeaderContentService {
  template = signal<TemplateRef<unknown> | undefined>(undefined);
}

@Directive({ selector: 'ng-template[appPageHeaderContent]' })
export class PageHeaderContent {
  constructor() {
    const pageHeaderContentService = inject(PageHeaderContentService);
    const template = inject(TemplateRef);
    pageHeaderContentService.template.set(template);
    inject(DestroyRef).onDestroy(() =>
      pageHeaderContentService.template.update((shown) => (shown === template ? undefined : shown)),
    );
  }
}

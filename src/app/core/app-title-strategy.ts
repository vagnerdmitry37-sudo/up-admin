import { Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { translateText } from '@core/interface-language/translate';
import { TranslocoService } from '@jsverse/transloco';
import { routeTitles } from './route-titles';

@Injectable()
export class AppTitleStrategy extends TitleStrategy {
  private title = inject(Title);
  private shown?: RouterStateSnapshot;

  constructor() {
    super();
    inject(TranslocoService)
      .langChanges$.pipe(takeUntilDestroyed())
      .subscribe(() => {
        if (this.shown) this.updateTitle(this.shown);
      });
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.shown = snapshot;
    const pageTitle = routeTitles(snapshot.root)
      .map((title) => translateText(title))
      .join(' / ');
    this.title.setTitle(pageTitle ? `${pageTitle} · UP` : 'UP');
  }
}

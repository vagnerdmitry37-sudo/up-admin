import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { ActionService } from '@shared/actions/action.service';
import { PageHeaderContent } from '@shared/page-header-content/page-header-content';
import { ProductHeader } from '../product-header/product-header';

@Component({
  selector: 'app-product-layout',
  imports: [RouterOutlet, ProductHeader, PageHeaderContent],
  templateUrl: './product-layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductLayout {
  id = input<string>();

  private router = inject(Router);

  constructor() {
    inject(ActionService).register(() => {
      const id = this.id();
      if (!id) return;
      return {
        details: { link: this.linkTo('details', id) },
        plan: { link: this.linkTo('plan-steps', id) },
        schedule: { link: this.linkTo('schedule', id) },
      };
    });
  }

  private linkTo = (page: string, id: string) => () =>
    this.router.createUrlTree(['/products', page], { queryParams: { id } });
}

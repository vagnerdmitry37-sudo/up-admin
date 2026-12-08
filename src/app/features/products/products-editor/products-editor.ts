import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { ActionService } from '@shared/actions/action.service';

@Component({
  selector: 'app-products-editor',
  imports: [RouterOutlet],
  templateUrl: './products-editor.html',
  styleUrl: './products-editor.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsEditor {
  productId = input<string>();

  private router = inject(Router);

  constructor() {
    inject(ActionService).register(() => {
      const productId = this.productId();
      if (!productId) return;
      return {
        details: {
          link: () =>
            this.router.createUrlTree(['/products/editor'], { queryParams: { productId } }),
        },
        plan: {
          link: () =>
            this.router.createUrlTree(['/products/editor/plan'], { queryParams: { productId } }),
        },
        schedule: {
          link: () =>
            this.router.createUrlTree(['/products/editor/schedule'], {
              queryParams: { productId },
            }),
        },
      };
    });
  }
}

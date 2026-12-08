import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, RouterOutlet } from '@angular/router';
import { registerNavigationAction } from '@shared/actions/navigation-action';

@Component({
  selector: 'app-products-editor',
  imports: [RouterOutlet],
  templateUrl: './products-editor.html',
  styleUrl: './products-editor.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsEditor {
  private queryParams = toSignal(inject(ActivatedRoute).queryParams, {
    initialValue: {} as Params,
  });

  private productId = computed<string | undefined>(() => {
    const { id, product } = this.queryParams();
    return product ?? id;
  });

  constructor() {
    const withProduct = (queryParams: (productId: string) => Params) => () => {
      const productId = this.productId();
      return productId ? queryParams(productId) : null;
    };
    registerNavigationAction(
      'details',
      '/products/editor',
      withProduct((id) => ({ id })),
    );
    registerNavigationAction(
      'plan',
      '/products/editor/plan',
      withProduct((product) => ({ product })),
    );
    registerNavigationAction(
      'schedule',
      '/products/editor/schedule',
      withProduct((product) => ({ product })),
    );
  }
}

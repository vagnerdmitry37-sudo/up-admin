import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterOutlet } from '@angular/router';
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
}

import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PageHeaderContent } from '@shared/page-header-content/page-header-content';
import { KeyFieldsPanel } from '../key-fields/key-fields-panel/key-fields-panel';

@Component({
  selector: 'app-product-layout',
  imports: [RouterOutlet, KeyFieldsPanel, PageHeaderContent],
  templateUrl: './product-layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductLayout {
  id = input<string>();
}

import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-row',
  template: '<ng-content />',
  styleUrl: './row.scss',
  host: { '[style.--app-row-columns]': 'columns()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Row {
  columns = input<string>();
}

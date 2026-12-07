import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-row',
  template: '<ng-content />',
  styleUrl: './row.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Row {}

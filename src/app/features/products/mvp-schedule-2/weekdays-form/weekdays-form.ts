import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-weekdays-form',
  templateUrl: './weekdays-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WeekdaysForm {}

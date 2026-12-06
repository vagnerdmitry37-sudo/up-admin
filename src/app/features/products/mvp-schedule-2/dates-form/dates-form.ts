import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-dates-form',
  templateUrl: './dates-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatesForm {}

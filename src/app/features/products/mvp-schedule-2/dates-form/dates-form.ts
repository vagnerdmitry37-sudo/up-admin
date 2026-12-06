import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Duration } from '../duration/duration';

@Component({
  selector: 'app-dates-form',
  imports: [Duration],
  templateUrl: './dates-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatesForm {
  durationMinutes = signal<number | null>(null);
}

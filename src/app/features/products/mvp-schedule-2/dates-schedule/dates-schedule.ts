import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Duration } from '../duration/duration';

@Component({
  selector: 'app-dates-schedule',
  imports: [Duration],
  templateUrl: './dates-schedule.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatesSchedule {
  durationMinutes = signal<number | null>(null);
}

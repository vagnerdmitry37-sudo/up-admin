import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  ActivePeriod,
  ActivePeriodValue,
  activePeriodFromSchedule,
} from '../active-period/active-period';
import { Duration } from '../duration/duration';

@Component({
  selector: 'app-weekdays-form',
  imports: [ActivePeriod, Duration],
  templateUrl: './weekdays-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WeekdaysForm {
  durationMinutes = signal<number | null>(null);
  activePeriod = signal<ActivePeriodValue>(activePeriodFromSchedule(null));
}

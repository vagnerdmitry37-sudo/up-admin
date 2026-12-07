import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  ActivePeriod,
  ActivePeriodValue,
  activePeriodFromSchedule,
} from '../active-period/active-period';
import { Duration } from '../duration/duration';

@Component({
  selector: 'app-every-day-schedule',
  imports: [ActivePeriod, Duration],
  templateUrl: './every-day-schedule.html',
  styles: ':host { display: contents; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EveryDaySchedule {
  durationMinutes = signal<number | null>(null);
  activePeriod = signal<ActivePeriodValue>(activePeriodFromSchedule(null));
}

import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  ActivePeriod,
  ActivePeriodValue,
  activePeriodFromSchedule,
} from '../active-period/active-period';
import { Duration } from '../duration/duration';

@Component({
  selector: 'app-every-day-form',
  imports: [ActivePeriod, Duration],
  templateUrl: './every-day-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EveryDayForm {
  durationMinutes = signal<number | null>(null);
  activePeriod = signal<ActivePeriodValue>(activePeriodFromSchedule(null));
}

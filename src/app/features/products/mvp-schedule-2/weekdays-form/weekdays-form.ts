import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DayOfWeek } from '@core/api/models';
import {
  ActivePeriod,
  ActivePeriodValue,
  activePeriodFromSchedule,
} from '../active-period/active-period';
import { Duration } from '../duration/duration';
import { WeekdayPicker } from './weekday-picker/weekday-picker';

@Component({
  selector: 'app-weekdays-form',
  imports: [ActivePeriod, Duration, WeekdayPicker],
  templateUrl: './weekdays-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WeekdaysForm {
  durationMinutes = signal<number | null>(null);
  activePeriod = signal<ActivePeriodValue>(activePeriodFromSchedule(null));
  days = signal<DayOfWeek[]>([]);
}

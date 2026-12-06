import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DayOfWeek } from '@core/api/models';
import { ReferenceDataService } from '@core/reference-data.service';
import { FormSection } from '@shared/form-section/form-section';
import {
  ActivePeriod,
  ActivePeriodValue,
  activePeriodFromSchedule,
} from '../active-period/active-period';
import { DepartureTimes } from '../departure-times/departure-times';
import { Duration } from '../duration/duration';
import { WeekdayPicker } from './weekday-picker/weekday-picker';

@Component({
  selector: 'app-weekdays-form',
  imports: [ActivePeriod, DepartureTimes, Duration, FormSection, WeekdayPicker],
  templateUrl: './weekdays-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WeekdaysForm {
  durationMinutes = signal<number | null>(null);
  activePeriod = signal<ActivePeriodValue>(activePeriodFromSchedule(null));
  days = signal<DayOfWeek[]>([]);
  departureTimes = signal<Partial<Record<DayOfWeek, string[]>>>({});

  private daysOfWeek = inject(ReferenceDataService).daysOfWeek;

  selectedDays = computed(() => this.daysOfWeek().filter((day) => this.days().includes(day.value)));

  setDepartureTimes = (day: DayOfWeek, times: string[]) =>
    this.departureTimes.update((departureTimes) => ({ ...departureTimes, [day]: times }));
}

import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DayOfWeek } from '@core/api/models';
import { ReferenceDataService } from '@core/reference-data.service';
import { FormSection } from '@shared/form-section/form-section';
import { eachDayOfInterval, getDay, parseISO } from 'date-fns';
import {
  ActivePeriod,
  ActivePeriodValue,
  activePeriodFromSchedule,
} from '../active-period/active-period';
import { DepartureTimes } from '../departure-times/departure-times';
import { Duration } from '../duration/duration';
import {
  DepartureTimesBetween,
  ExclusionValue,
  Exclusions,
  RunningDays,
} from '../exclusions/exclusions';
import { WeekdayPicker } from './weekday-picker/weekday-picker';

const toDate = (isoDate: string | null) => (isoDate ? parseISO(isoDate) : null);

@Component({
  selector: 'app-weekdays-schedule',
  imports: [ActivePeriod, DepartureTimes, Duration, Exclusions, FormSection, WeekdayPicker],
  templateUrl: './weekdays-schedule.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WeekdaysSchedule {
  durationMinutes = signal<number | null>(null);
  activePeriod = signal<ActivePeriodValue>(activePeriodFromSchedule(null));
  days = signal<DayOfWeek[]>([]);
  departureTimes = signal<Partial<Record<DayOfWeek, string[]>>>({});
  exclusions = signal<ExclusionValue[]>([]);

  private daysOfWeek = inject(ReferenceDataService).daysOfWeek;

  selectedDays = computed(() => this.daysOfWeek().filter((day) => this.days().includes(day.value)));

  runningDays = computed<RunningDays>(() => ({
    minDate: toDate(this.activePeriod().activeFrom),
    maxDate: toDate(this.activePeriod().activeTo),
    disabledDays: this.daysOfWeek()
      .filter((day) => !this.days().includes(day.value))
      .map((day) => day.index),
    disabledDates: [],
  }));

  departureTimesBetween = computed<DepartureTimesBetween>(() => {
    const selectedDays = this.selectedDays();
    const departureTimes = this.departureTimes();
    return (from, to) => {
      const weekdayIndexes = new Set(
        eachDayOfInterval({ start: from, end: to }).map((date) => getDay(date)),
      );
      const times = selectedDays
        .filter((day) => weekdayIndexes.has(day.index))
        .flatMap((day) => departureTimes[day.value] ?? []);
      return [...new Set(times)].sort();
    };
  });

  setDepartureTimes = (day: DayOfWeek, times: string[]) =>
    this.departureTimes.update((departureTimes) => ({ ...departureTimes, [day]: times }));
}

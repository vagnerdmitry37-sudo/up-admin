import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DayOfWeek } from '@core/api/models';
import { ReferenceDataService } from '@core/reference-data.service';
import { FormControl, NonNullableFormBuilder } from '@angular/forms';
import { MultiTimeField } from '@shared/form-fields/multi-time-field/multi-time-field';
import { FormSection } from '@shared/form-section/form-section';
import { eachDayOfInterval, getDay, parseISO } from 'date-fns';
import {
  ActivePeriod,
  ActivePeriodValue,
  activePeriodFromSchedule,
} from '../active-period/active-period';
import { Duration } from '../duration/duration';
import {
  DepartureTimesBetween,
  OverrideValue,
  Overrides,
  RunningDays,
} from '../overrides/overrides';
import { WeekdayPicker } from './weekday-picker/weekday-picker';

const toDate = (isoDate: string | null) => (isoDate ? parseISO(isoDate) : null);

@Component({
  selector: 'app-weekdays-schedule',
  imports: [MultiTimeField, ActivePeriod, Duration, Overrides, FormSection, WeekdayPicker],
  templateUrl: './weekdays-schedule.html',
  styles: ':host { display: contents; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WeekdaysSchedule {
  durationMinutes = signal<number | null>(null);
  activePeriod = signal<ActivePeriodValue>(activePeriodFromSchedule(null));
  days = signal<DayOfWeek[]>([]);
  overrides = signal<OverrideValue[]>([]);

  private formBuilder = inject(NonNullableFormBuilder);

  departureTimeControls = this.formBuilder.record<FormControl<string[] | null>>({});

  departureTimes = toSignal(this.departureTimeControls.valueChanges, {
    initialValue: {} as Partial<Record<string, string[] | null>>,
  });

  timesControl = (key: string) => {
    if (!this.departureTimeControls.contains(key)) {
      this.departureTimeControls.addControl(key, this.formBuilder.control<string[] | null>([]), {
        emitEvent: false,
      });
    }
    return this.departureTimeControls.controls[key];
  };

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
}

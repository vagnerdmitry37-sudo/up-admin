import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, NonNullableFormBuilder } from '@angular/forms';
import { MultiTimeField } from '@shared/form-fields/multi-time-field/multi-time-field';
import { FormSection } from '@shared/form-section/form-section';
import { eachDayOfInterval, format, formatISO, parseISO } from 'date-fns';
import { Duration } from '../duration/duration';
import {
  DepartureTimesBetween,
  OverrideValue,
  Overrides,
  RunningDays,
} from '../overrides/overrides';
import { DatesPicker } from './dates-picker/dates-picker';

const toIsoDate = (date: Date) => formatISO(date, { representation: 'date' });

const toHeading = (isoDate: string) => format(parseISO(isoDate), 'EEE, d MMM yyyy');

@Component({
  selector: 'app-specific-dates-schedule',
  imports: [MultiTimeField, DatesPicker, Duration, Overrides, FormSection],
  templateUrl: './specific-dates-schedule.html',
  styles: ':host { display: contents; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpecificDatesSchedule {
  durationMinutes = signal<number | null>(null);
  dates = signal<string[]>([]);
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

  selectedDates = computed(() =>
    this.dates().map((date) => ({ value: date, heading: toHeading(date) })),
  );

  runningDays = computed<RunningDays>(() => {
    const dates = this.dates();
    if (dates.length === 0) {
      return { minDate: null, maxDate: null, disabledDays: [], disabledDates: [] };
    }
    const start = parseISO(dates[0]);
    const end = parseISO(dates[dates.length - 1]);
    return {
      minDate: start,
      maxDate: end,
      disabledDays: [],
      disabledDates: eachDayOfInterval({ start, end }).filter(
        (date) => !dates.includes(toIsoDate(date)),
      ),
    };
  });

  departureTimesBetween = computed<DepartureTimesBetween>(() => {
    const dates = this.dates();
    const departureTimes = this.departureTimes();
    return (from, to) => {
      const datesInRange = new Set(eachDayOfInterval({ start: from, end: to }).map(toIsoDate));
      const times = dates
        .filter((date) => datesInRange.has(date))
        .flatMap((date) => departureTimes[date] ?? []);
      return [...new Set(times)].sort();
    };
  });
}

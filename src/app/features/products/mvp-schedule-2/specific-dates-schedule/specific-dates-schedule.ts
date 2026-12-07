import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormSection } from '@shared/form-section/form-section';
import { eachDayOfInterval, format, formatISO, parseISO } from 'date-fns';
import { DepartureTimes } from '../departure-times/departure-times';
import { Duration } from '../duration/duration';
import {
  DepartureTimesBetween,
  ExclusionValue,
  Exclusions,
  RunningDays,
} from '../exclusions/exclusions';
import { DatesPicker } from './dates-picker/dates-picker';

const toIsoDate = (date: Date) => formatISO(date, { representation: 'date' });

const toHeading = (isoDate: string) => format(parseISO(isoDate), 'EEE, d MMM yyyy');

@Component({
  selector: 'app-specific-dates-schedule',
  imports: [DatesPicker, DepartureTimes, Duration, Exclusions, FormSection],
  templateUrl: './specific-dates-schedule.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpecificDatesSchedule {
  durationMinutes = signal<number | null>(null);
  dates = signal<string[]>([]);
  departureTimes = signal<Partial<Record<string, string[]>>>({});
  exclusions = signal<ExclusionValue[]>([]);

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

  setDepartureTimes = (date: string, times: string[]) =>
    this.departureTimes.update((departureTimes) => ({ ...departureTimes, [date]: times }));
}

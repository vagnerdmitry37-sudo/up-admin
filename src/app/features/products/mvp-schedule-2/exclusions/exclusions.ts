import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  model,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, NonNullableFormBuilder } from '@angular/forms';
import { DateTimeField } from '@shared/form-fields/date-time-field/date-time-field';
import { SearchField } from '@shared/form-fields/search-field/search-field';
import { FormSection } from '@shared/form-section/form-section';
import { formatISO, parseISO } from 'date-fns';
import { Observable, of } from 'rxjs';

export interface ExclusionValue {
  from: string;
  to: string;
  departureTime: string | null;
}

export interface RunningDays {
  minDate: Date | null;
  maxDate: Date | null;
  disabledDays: number[];
  disabledDates: Date[];
}

export type DepartureTimesBetween = (from: Date, to: Date) => string[];

type ExclusionRow = FormGroup<{
  dates: FormControl<(Date | null)[] | null>;
  departureTimes: FormControl<string[] | null>;
}>;

interface ExclusionRange {
  from: string;
  to: string;
  departureTimes: string[];
}

const TIME_OF_DAY_LENGTH = 5;

const toIsoDate = (date: Date) => formatISO(date, { representation: 'date' });

const toTimeOfDay = (time: string) => time.slice(0, TIME_OF_DAY_LENGTH);

const toRanges = (exclusions: ExclusionValue[]): ExclusionRange[] =>
  exclusions.reduce<ExclusionRange[]>((ranges, { from, to, departureTime }) => {
    const range = ranges.find((each) => each.from === from && each.to === to);
    const times = departureTime ? [toTimeOfDay(departureTime)] : [];
    if (range) {
      range.departureTimes.push(...times);
      return ranges;
    }
    return [...ranges, { from, to, departureTimes: times }];
  }, []);

const isSameExclusions = (first: ExclusionValue[], second: ExclusionValue[]) =>
  JSON.stringify(first) === JSON.stringify(second);

@Component({
  selector: 'app-exclusions',
  imports: [DateTimeField, FormSection, SearchField],
  templateUrl: './exclusions.html',
  styleUrl: './exclusions.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Exclusions {
  value = model<ExclusionValue[]>([]);
  runningDays = input<RunningDays>({
    minDate: null,
    maxDate: null,
    disabledDays: [],
    disabledDates: [],
  });
  departureTimesBetween = input<DepartureTimesBetween>(() => []);

  private formBuilder = inject(NonNullableFormBuilder);
  private searches = new WeakMap<ExclusionRow, (query: string) => Observable<string[]>>();

  private row = (dates: (Date | null)[] | null, departureTimes: string[]): ExclusionRow => {
    const datesControl = this.formBuilder.control<(Date | null)[] | null>(dates);
    const departureTimesControl = this.formBuilder.control<string[] | null>({
      value: departureTimes,
      disabled: !dates?.[0],
    });
    datesControl.valueChanges.subscribe((picked) =>
      picked?.[0]
        ? departureTimesControl.enable({ emitEvent: false })
        : departureTimesControl.disable({ emitEvent: false }),
    );
    const row = this.formBuilder.group({
      dates: datesControl,
      departureTimes: departureTimesControl,
    });
    this.searches.set(row, (query) => {
      const [from, to] = datesControl.value ?? [];
      const times = from ? this.departureTimesBetween()(from, to ?? from) : [];
      return of(times.filter((time) => time.includes(query.trim())));
    });
    return row;
  };

  rows = this.formBuilder.array<ExclusionRow>([this.row(null, [])]);

  private currentValue = (): ExclusionValue[] =>
    this.rows.getRawValue().flatMap(({ dates, departureTimes }): ExclusionValue[] => {
      const [from, to] = dates ?? [];
      if (!from) {
        return [];
      }
      const range = { from: toIsoDate(from), to: toIsoDate(to ?? from) };
      const times = [...(departureTimes ?? [])].sort();
      return times.length > 0
        ? times.map((departureTime) => ({ ...range, departureTime }))
        : [{ ...range, departureTime: null }];
    });

  searchFor = (row: ExclusionRow) => this.searches.get(row) ?? (() => of([]));

  timeLabel = (time: string) => time;

  constructor() {
    effect(() => {
      const value = this.value();
      untracked(() => {
        if (!isSameExclusions(value, this.currentValue())) {
          this.rows.clear({ emitEvent: false });
          toRanges(value).forEach((range) =>
            this.rows.push(
              this.row([parseISO(range.from), parseISO(range.to)], range.departureTimes),
              { emitEvent: false },
            ),
          );
          this.rows.push(this.row(null, []), { emitEvent: false });
          this.rows.updateValueAndValidity();
        }
      });
    });

    this.rows.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.keepOneEmptyRowLast();
      this.value.set(this.currentValue());
    });
  }

  private keepOneEmptyRowLast(): void {
    const isEmpty = (row: ExclusionRow) => !row.controls.dates.value?.[0];
    const rows = this.rows.controls;
    const last = rows.at(-1);
    const emptyIndex = rows.findIndex((row) => row !== last && isEmpty(row));
    if (emptyIndex !== -1) {
      this.rows.removeAt(emptyIndex, { emitEvent: false });
    } else if (!last || !isEmpty(last)) {
      this.rows.push(this.row(null, []), { emitEvent: false });
    }
  }
}

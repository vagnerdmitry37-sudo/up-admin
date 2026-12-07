import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  model,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, NonNullableFormBuilder } from '@angular/forms';
import { DateTimeField } from '@shared/form-fields/date-time-field/date-time-field';
import { MultiSelectField } from '@shared/form-fields/multi-select-field/multi-select-field';
import { FormSection } from '@shared/form-section/form-section';
import { eachDayOfInterval, formatISO, parseISO } from 'date-fns';
import { timeOptions, toTimeOfDay } from '../time-options';

export interface OverrideValue {
  from: string;
  to: string;
  departureTimes: string[];
}

export interface RunningDays {
  minDate: Date | null;
  maxDate: Date | null;
  disabledDays: number[];
  disabledDates: Date[];
}

export type DepartureTimesBetween = (from: Date, to: Date) => string[];

type OverrideRow = FormGroup<{
  dates: FormControl<(Date | null)[] | null>;
  departureTimes: FormControl<string[] | null>;
}>;

const toIsoDate = (date: Date) => formatISO(date, { representation: 'date' });

const isSameOverrides = (first: OverrideValue[], second: OverrideValue[]) =>
  JSON.stringify(first) === JSON.stringify(second);

const datesOf = (row: OverrideRow) => {
  const [from, to] = row.controls.dates.value ?? [];
  return from ? { from, to: to ?? from } : null;
};

@Component({
  selector: 'app-overrides',
  imports: [DateTimeField, FormSection, MultiSelectField],
  templateUrl: './overrides.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Overrides {
  value = model<OverrideValue[]>([]);
  runningDays = input<RunningDays>({
    minDate: null,
    maxDate: null,
    disabledDays: [],
    disabledDates: [],
  });
  departureTimesBetween = input<DepartureTimesBetween>(() => []);

  private formBuilder = inject(NonNullableFormBuilder);
  private destroyRef = inject(DestroyRef);

  private row = (dates: (Date | null)[] | null, departureTimes: string[]): OverrideRow => {
    const row = this.formBuilder.group({
      dates: this.formBuilder.control<(Date | null)[] | null>(dates),
      departureTimes: this.formBuilder.control<string[] | null>(departureTimes),
    });
    row.controls.dates.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.prefillDepartureTimes(row));
    return row;
  };

  rows = this.formBuilder.array<OverrideRow>([this.row(null, [])]);

  private currentValue = (): OverrideValue[] =>
    this.rows.controls.flatMap((row): OverrideValue[] => {
      const dates = datesOf(row);
      return dates
        ? [
            {
              from: toIsoDate(dates.from),
              to: toIsoDate(dates.to),
              departureTimes: [...(row.controls.departureTimes.value ?? [])].sort(),
            },
          ]
        : [];
    });

  disabledDates = (row: OverrideRow) => {
    const coveredByOtherRows = this.rows.controls
      .filter((other) => other !== row)
      .flatMap((other) => {
        const dates = datesOf(other);
        return dates ? eachDayOfInterval({ start: dates.from, end: dates.to }) : [];
      });
    return [...this.runningDays().disabledDates, ...coveredByOtherRows];
  };

  timeOptions = (row: OverrideRow) => {
    const dates = datesOf(row);
    const runningTimes = dates ? this.departureTimesBetween()(dates.from, dates.to) : [];
    return timeOptions([...runningTimes, ...(row.controls.departureTimes.value ?? [])]);
  };

  constructor() {
    effect(() => {
      const value = this.value();
      untracked(() => {
        if (!isSameOverrides(value, this.currentValue())) {
          this.rows.clear({ emitEvent: false });
          value.forEach(({ from, to, departureTimes }) =>
            this.rows.push(
              this.row([parseISO(from), parseISO(to)], departureTimes.map(toTimeOfDay)),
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

  private prefillDepartureTimes(row: OverrideRow): void {
    const dates = datesOf(row);
    const times = row.controls.departureTimes;
    if (dates && !times.dirty) {
      times.setValue(this.departureTimesBetween()(dates.from, dates.to));
    }
  }

  private keepOneEmptyRowLast(): void {
    const isEmpty = (row: OverrideRow) => !datesOf(row);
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

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, NonNullableFormBuilder } from '@angular/forms';
import { DateTimeField } from '@shared/form-fields/date-time-field/date-time-field';
import { MultiSelectField } from '@shared/form-fields/multi-select-field/multi-select-field';
import { FormSection } from '@shared/form-section/form-section';
import { eachDayOfInterval, format, formatISO, isSameDay, isSameYear, parseISO } from 'date-fns';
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

const DAY = 'd MMM';
const DAY_AND_YEAR = 'd MMM yyyy';

const rangeHeading = (from: Date, to: Date) => {
  if (isSameDay(from, to)) {
    return format(from, DAY_AND_YEAR);
  }
  const start = format(from, isSameYear(from, to) ? DAY : DAY_AND_YEAR);
  return `${start} – ${format(to, DAY_AND_YEAR)}`;
};

const isSameDates = (first: Date[], second: Date[]) =>
  first.length === second.length &&
  first.every((date, index) => date.getTime() === second[index].getTime());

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

  heading = (row: OverrideRow) => {
    const dates = datesOf(row);
    return dates ? `Override · ${rangeHeading(dates.from, dates.to)}` : 'New override';
  };

  private rowsChanged = signal(0);

  private disabledDatesByRow = new Map<OverrideRow, Date[]>();

  disabledDates = computed(() => {
    this.rowsChanged();
    const runningDisabledDates = this.runningDays().disabledDates;
    const previous = this.disabledDatesByRow;
    this.disabledDatesByRow = new Map(
      this.rows.controls.map((row) => {
        const dates = [...runningDisabledDates, ...this.datesCoveredByOtherRows(row)];
        const kept = previous.get(row);
        return [row, kept && isSameDates(kept, dates) ? kept : dates];
      }),
    );
    return this.disabledDatesByRow;
  });

  private datesCoveredByOtherRows = (row: OverrideRow) =>
    this.rows.controls
      .filter((other) => other !== row)
      .flatMap((other) => {
        const dates = datesOf(other);
        return dates ? eachDayOfInterval({ start: dates.from, end: dates.to }) : [];
      });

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
          this.rowsChanged.update((count) => count + 1);
        }
      });
    });

    this.rows.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.keepOneEmptyRowLast();
      this.rowsChanged.update((count) => count + 1);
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

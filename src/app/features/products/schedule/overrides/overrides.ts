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
import {
  DateSelectionMode,
  DateTimeField,
} from '@shared/form-fields/date-time-field/date-time-field';
import { MultiTimeField } from '@shared/form-fields/multi-time-field/multi-time-field';
import { FormSection } from '@shared/form-section/form-section';
import { Row } from '@shared/row/row';
import { formatISO, parseISO } from 'date-fns';
import { toTimeOfDay } from '../time-options';

export interface OverrideValue {
  from: string;
  to: string;
  departureTimes: string[];
}

type OverrideRow = FormGroup<{
  mode: FormControl<DateSelectionMode>;
  dates: FormControl<(Date | null)[] | null>;
  departureTimes: FormControl<string[] | null>;
}>;

const SELECTION_MODES: DateSelectionMode[] = ['range', 'multiple'];

const toIsoDate = (date: Date) => formatISO(date, { representation: 'date' });

const pickedDates = (row: OverrideRow) =>
  (row.controls.dates.value ?? []).filter((date): date is Date => date !== null);

const isEmpty = (row: OverrideRow) => pickedDates(row).length === 0;

const toValue = (row: OverrideRow): OverrideValue[] => {
  const dates = pickedDates(row);
  const departureTimes = row.controls.departureTimes.value ?? [];
  if (row.controls.mode.value === 'multiple') {
    return dates.map((date) => ({ from: toIsoDate(date), to: toIsoDate(date), departureTimes }));
  }
  const [from, to = from] = dates;
  return from ? [{ from: toIsoDate(from), to: toIsoDate(to), departureTimes }] : [];
};

const isSameOverrides = (first: OverrideValue[], second: OverrideValue[]) =>
  JSON.stringify(first) === JSON.stringify(second);

@Component({
  selector: 'app-overrides',
  imports: [DateTimeField, FormSection, MultiTimeField, Row],
  templateUrl: './overrides.html',
  styles: ':host { display: contents; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Overrides {
  heading = input('Override');

  value = model<OverrideValue[]>([]);

  selectionModes = SELECTION_MODES;

  private formBuilder = inject(NonNullableFormBuilder);

  private destroyRef = inject(DestroyRef);

  private row = (dates: Date[] | null = null, departureTimes: string[] = []): OverrideRow => {
    const row = this.formBuilder.group({
      mode: this.formBuilder.control<DateSelectionMode>('range'),
      dates: this.formBuilder.control<(Date | null)[] | null>(dates),
      departureTimes: this.formBuilder.control<string[] | null>({
        value: departureTimes,
        disabled: !dates?.length,
      }),
    });
    row.controls.dates.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      const times = row.controls.departureTimes;
      if (isEmpty(row)) {
        times.disable({ emitEvent: false });
      } else {
        times.enable({ emitEvent: false });
      }
    });
    return row;
  };

  rows = this.formBuilder.array<OverrideRow>([this.row()]);

  hasDates = (row: OverrideRow) => !isEmpty(row);

  private currentValue = () => this.rows.controls.flatMap(toValue);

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
          this.rows.push(this.row(), { emitEvent: false });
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
    const rows = this.rows.controls;
    const last = rows.at(-1);
    const emptyIndex = rows.findIndex((row) => row !== last && isEmpty(row));
    if (emptyIndex !== -1) {
      this.rows.removeAt(emptyIndex, { emitEvent: false });
    } else if (!last || !isEmpty(last)) {
      this.rows.push(this.row(), { emitEvent: false });
    }
  }
}

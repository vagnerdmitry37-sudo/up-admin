import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DatePicker } from '@openng/optimus-ui/datepicker';
import { SelectButton } from '@openng/optimus-ui/selectbutton';
import { compareAsc } from 'date-fns';
import { map, startWith, switchMap } from 'rxjs';
import { showClearAfterFirstRender } from '../date-picker-clear';
import { FieldFrame } from '../field-frame/field-frame';
import { FormField, formFieldHost } from '../form-field';

export type DateSelectionMode = 'single' | 'range' | 'multiple';

const SELECTION_MODE_LABELS: Record<DateSelectionMode, string> = {
  single: 'Date',
  range: 'Range',
  multiple: 'Dates',
};

const isDateList = (value: unknown): value is Date[] =>
  Array.isArray(value) && value.every((item) => item instanceof Date);

const isSorted = (dates: Date[]) =>
  dates.every((date, index) => index === 0 || compareAsc(dates[index - 1], date) <= 0);

@Component({
  selector: 'app-date-time-field',
  imports: [FormsModule, ReactiveFormsModule, DatePicker, SelectButton, FieldFrame],
  hostDirectives: [formFieldHost],
  templateUrl: './date-time-field.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DateTimeField {
  readonly withTime = input(true);
  selectionMode = model<DateSelectionMode>('single');
  selectionModes = input<DateSelectionMode[]>([]);
  readonly placeholder = input<string>();
  readonly symbolPlaceholder = input(false);
  readonly minDate = input<Date | null>(null);
  readonly maxDate = input<Date | null>(null);
  readonly disabledDays = input<number[]>([]);
  readonly disabledDates = input<Date[]>([]);

  protected readonly field = inject(FormField);
  protected readonly showClear = showClearAfterFirstRender();

  selectionModeOptions = computed(() =>
    this.selectionModes().map((mode) => ({ value: mode, label: SELECTION_MODE_LABELS[mode] })),
  );

  changeSelectionMode = (mode: DateSelectionMode) => {
    const control = this.field.control();
    control.setValue(null);
    control.markAsDirty();
    this.selectionMode.set(mode);
  };

  constructor() {
    toObservable(this.field.control)
      .pipe(
        switchMap((control) =>
          control.valueChanges.pipe(
            startWith(control.value),
            map((value) => ({ control, value })),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe(({ control, value }) => {
        if (this.selectionMode() === 'multiple' && isDateList(value) && !isSorted(value)) {
          control.setValue([...value].sort(compareAsc));
        }
      });
  }
}

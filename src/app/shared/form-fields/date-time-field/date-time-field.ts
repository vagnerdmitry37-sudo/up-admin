import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslocoPipe } from '@jsverse/transloco';
import { TextKey } from '@core/interface-language/interface-texts';
import { injectTranslate } from '@core/interface-language/translate';
import { DatePicker } from '@openng/optimus-ui/datepicker';
import { SelectButton } from '@openng/optimus-ui/selectbutton';
import { compareAsc } from 'date-fns';
import { map, startWith, switchMap } from 'rxjs';
import { showClearAfterFirstRender } from '../date-picker-clear';
import { FieldFrame } from '../field-frame/field-frame';
import { FormField, formFieldHost } from '../form-field';

export type DateSelectionMode = 'single' | 'range' | 'multiple';

const SELECTION_MODE_LABELS: Record<DateSelectionMode, TextKey> = {
  single: 'fields.date',
  range: 'fields.dateRange',
  multiple: 'fields.dates',
};

const isDateList = (value: unknown): value is Date[] =>
  Array.isArray(value) && value.every((item) => item instanceof Date);

const isSorted = (dates: Date[]) =>
  dates.every((date, index) => index === 0 || compareAsc(dates[index - 1], date) <= 0);

@Component({
  selector: 'app-date-time-field',
  imports: [TranslocoPipe, FormsModule, ReactiveFormsModule, DatePicker, SelectButton, FieldFrame],
  hostDirectives: [formFieldHost],
  templateUrl: './date-time-field.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DateTimeField {
  withTime = input(true);
  selectionMode = model<DateSelectionMode>('single');
  selectionModes = input<DateSelectionMode[]>([]);
  placeholder = input<string>();
  symbolPlaceholder = input(false);
  minDate = input<Date | null>(null);
  maxDate = input<Date | null>(null);
  disabledDays = input<number[]>([]);
  disabledDates = input<Date[]>([]);

  field = inject(FormField);
  private translate = injectTranslate();
  showClear = showClearAfterFirstRender();

  selectionModeOptions = computed(() =>
    this.selectionModes().map((mode) => ({
      value: mode,
      label: this.translate(SELECTION_MODE_LABELS[mode]),
    })),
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

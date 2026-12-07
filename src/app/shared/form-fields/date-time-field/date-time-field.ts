import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { DatePicker } from '@openng/optimus-ui/datepicker';
import { showClearAfterFirstRender } from '../date-picker-clear';
import { FieldFrame } from '../field-frame/field-frame';
import { FormField, formFieldHost } from '../form-field';

@Component({
  selector: 'app-date-time-field',
  imports: [ReactiveFormsModule, DatePicker, FieldFrame],
  hostDirectives: [formFieldHost],
  templateUrl: './date-time-field.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DateTimeField {
  readonly withTime = input(true);
  readonly range = input(false);
  multiple = input(false);
  readonly placeholder = input<string>();
  readonly symbolPlaceholder = input(false);
  readonly minDate = input<Date | null>(null);
  readonly maxDate = input<Date | null>(null);
  readonly disabledDays = input<number[]>([]);
  readonly disabledDates = input<Date[]>([]);

  protected readonly field = inject(FormField);
  protected readonly showClear = showClearAfterFirstRender();
}

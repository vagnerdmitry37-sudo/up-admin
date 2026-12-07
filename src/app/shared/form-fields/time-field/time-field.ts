import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { DatePicker } from '@openng/optimus-ui/datepicker';
import { showClearAfterFirstRender } from '../date-picker-clear';
import { FieldFrame } from '../field-frame/field-frame';
import { FormField, formFieldHost } from '../form-field';

@Component({
  selector: 'app-time-field',
  imports: [ReactiveFormsModule, DatePicker, FieldFrame],
  hostDirectives: [formFieldHost],
  templateUrl: './time-field.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimeField {
  protected readonly field = inject(FormField);
  protected readonly showClear = showClearAfterFirstRender();
}

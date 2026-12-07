import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MultiSelect } from '@openng/optimus-ui/multiselect';
import { FieldFrame } from '../field-frame/field-frame';
import { FormField, formFieldHost } from '../form-field';

export interface MultiSelectOption<Value> {
  value: Value;
  label: string;
  filterText?: string;
}

@Component({
  selector: 'app-multi-select-field',
  imports: [ReactiveFormsModule, MultiSelect, FieldFrame],
  hostDirectives: [formFieldHost],
  templateUrl: './multi-select-field.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MultiSelectField<Value> {
  options = input.required<MultiSelectOption<Value>[]>();
  placeholder = input<string>();
  filterPlaceholder = input<string>();

  field = inject(FormField);
}

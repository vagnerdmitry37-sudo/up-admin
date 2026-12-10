import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Badge } from '@openng/optimus-ui/badge';
import { Select } from '@openng/optimus-ui/select';
import { FieldFrame } from '../field-frame/field-frame';
import { FormField, formFieldHost } from '../form-field';

@Component({
  selector: 'app-select-field',
  imports: [ReactiveFormsModule, Select, Badge, FieldFrame],
  hostDirectives: [formFieldHost],
  templateUrl: './select-field.html',
  styleUrl: './select-field.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectField {
  options = input.required<Select['options']>();
  withIcons = input(false);
  withBadges = input(false);
  searchable = input(false);
  placeholder = input<string>();
  clearable = input(false);
  field = inject(FormField);
}

import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { InputNumber } from '@openng/optimus-ui/inputnumber';
import { FieldFrame } from '../field-frame/field-frame';
import { FormField, formFieldHost } from '../form-field';

@Component({
  selector: 'app-number-field',
  imports: [ReactiveFormsModule, InputNumber, FieldFrame],
  hostDirectives: [formFieldHost],
  templateUrl: './number-field.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NumberField {
  field = inject(FormField);

  min = input<number>();
  fractionDigits = input(0);
  maxFractionDigits = input<number>();
  placeholder = input<string>();
  prefix = input<string>();
  suffix = input<string>();

  describedBy = computed(() =>
    [this.prefix() && this.field.prefixId, this.suffix() && this.field.suffixId, this.field.errorId]
      .filter(Boolean)
      .join(' '),
  );
}

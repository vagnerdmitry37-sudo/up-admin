import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { InputNumber } from '@openng/optimus-ui/inputnumber';
import { injectLocalize } from '@core/interface-language/localize';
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
  suffix = input<string>();
  localized = input(false, { transform: booleanAttribute });

  private localize = injectLocalize();
  locale = computed(() => (this.localized() ? this.localize.locale() : undefined));

  describedBy = computed(() =>
    [this.field.prefixId, this.suffix() && this.field.suffixId, this.field.errorId]
      .filter(Boolean)
      .join(' '),
  );
}

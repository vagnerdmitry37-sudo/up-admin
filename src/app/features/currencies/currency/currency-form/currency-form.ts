import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { NumberField } from '@shared/form-fields/number-field/number-field';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { FormLayout } from '@shared/form-layout/form-layout';
import { CurrencyFormGroup } from '../currency-form-value';

@Component({
  selector: 'app-currency-form',
  imports: [TranslocoPipe, FormLayout, NumberField, TextField],
  templateUrl: './currency-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CurrencyForm {
  form = input.required<CurrencyFormGroup>();
}

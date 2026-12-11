import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { FormLayout } from '@shared/form-layout/form-layout';
import { CustomerFormGroup } from '../customer-form-value';

@Component({
  selector: 'app-customer-form',
  imports: [TranslocoPipe, FormLayout, TextField],
  templateUrl: './customer-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerForm {
  form = input.required<CustomerFormGroup>();
}

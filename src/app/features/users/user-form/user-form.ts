import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { FormLayout } from '@shared/form-layout/form-layout';
import { UserFormGroup } from '../user-form-value';

@Component({
  selector: 'app-user-form',
  imports: [FormLayout, TextField],
  templateUrl: './user-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserForm {
  form = input.required<UserFormGroup>();
}

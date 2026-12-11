import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { Profile } from '@core/api/models';

export const profileFormGroup = (formBuilder: NonNullableFormBuilder) =>
  formBuilder.group({
    firstName: ['', [Validators.required, Validators.maxLength(100)]],
    lastName: ['', [Validators.required, Validators.maxLength(100)]],
    email: [{ value: '', disabled: true }],
  });

export const toProfileFormValue = ({ firstName, lastName, email }: Profile) => ({
  firstName: firstName ?? '',
  lastName: lastName ?? '',
  email: email ?? '',
});

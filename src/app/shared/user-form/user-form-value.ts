import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { UserDetails } from '@core/api/models';

export const userFormGroup = (formBuilder: NonNullableFormBuilder) =>
  formBuilder.group({
    firstName: ['', [Validators.required, Validators.maxLength(100)]],
    lastName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(256)]],
    photo: formBuilder.control<File | null>(null),
  });

export type UserFormGroup = ReturnType<typeof userFormGroup>;

export const toUserFormValue = ({
  firstName,
  lastName,
  email,
}: Pick<UserDetails, 'firstName' | 'lastName' | 'email'>) => ({
  firstName: firstName ?? '',
  lastName: lastName ?? '',
  email: email ?? '',
  photo: null,
});

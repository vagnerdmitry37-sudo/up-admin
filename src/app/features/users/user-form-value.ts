import { NonNullableFormBuilder, Validators } from '@angular/forms';

export const userFormGroup = (formBuilder: NonNullableFormBuilder) =>
  formBuilder.group({
    firstName: ['', [Validators.required, Validators.maxLength(100)]],
    lastName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(256)]],
  });

export type UserFormGroup = ReturnType<typeof userFormGroup>;

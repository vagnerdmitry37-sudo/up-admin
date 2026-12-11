import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { CreateCustomerRequest, Customer, UpdateCustomerRequest } from '@core/api/models';

export interface CustomerFormValue {
  name: string;
  email: string;
  phone: string;
}

export const customerFormGroup = (formBuilder: NonNullableFormBuilder) =>
  formBuilder.group({
    name: ['', [Validators.required, Validators.maxLength(200)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(256)]],
    phone: ['', [Validators.required, Validators.maxLength(50)]],
  });

export type CustomerFormGroup = ReturnType<typeof customerFormGroup>;

export const toCustomerFormValue = ({ name, email, phone }: Customer): CustomerFormValue => ({
  name,
  email,
  phone,
});

export const toCreateCustomerRequest = ({
  name,
  email,
  phone,
}: CustomerFormValue): CreateCustomerRequest => ({ name, email, phone });

export const toUpdateCustomerRequest = (
  value: CustomerFormValue & { id: string },
): UpdateCustomerRequest => ({ id: value.id, ...toCreateCustomerRequest(value) });

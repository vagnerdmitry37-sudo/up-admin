import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { ProductKeyFields, ProductStatus } from '@core/api/models';

export const keyFieldsFormGroup = (formBuilder: NonNullableFormBuilder) =>
  formBuilder.group({
    status: formBuilder.control<ProductStatus | null>(null, Validators.required),
  });

export type KeyFieldsFormGroup = ReturnType<typeof keyFieldsFormGroup>;

export const toKeyFieldsFormValue = (keyFields: ProductKeyFields) => ({
  status: keyFields.status,
});

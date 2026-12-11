import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { CreateOrderRequest, Customer, Order, UpdateOrderRequest } from '@core/api/models';

export interface OrderFormValue {
  customer: Customer | null;
}

export interface CompleteOrderFormValue extends OrderFormValue {
  customer: Customer;
}

export const orderFormGroup = (formBuilder: NonNullableFormBuilder) =>
  formBuilder.group({
    customer: formBuilder.control<Customer | null>(null, Validators.required),
  });

export type OrderFormGroup = ReturnType<typeof orderFormGroup>;

export const toOrderFormValue = ({ customer }: Order): OrderFormValue => ({ customer });

export const toCreateOrderRequest = ({ customer }: CompleteOrderFormValue): CreateOrderRequest => ({
  customerId: customer.id,
  items: [],
});

export const toUpdateOrderRequest = ({
  id,
  customer,
}: CompleteOrderFormValue & { id: string }): UpdateOrderRequest => ({
  id,
  customerId: customer.id,
});

import { CreateOrderRequest, Customer, UpdateOrderRequest } from '@core/api/models';
import { EntityUpdate } from '@core/entity-api';

export interface OrderFormValue {
  customer: Customer;
}

export const toCreateOrderRequest = ({ customer }: OrderFormValue): CreateOrderRequest => ({
  customerId: customer.id,
  items: [],
});

export const toUpdateOrderRequest = ({
  id,
  customer,
}: EntityUpdate<OrderFormValue>): UpdateOrderRequest => ({ id, customerId: customer.id });

import {
  CreateOrderItemRequest,
  OrderItem,
  Product,
  UpdateOrderItemRequest,
} from '@core/api/models';
import { EntityUpdate } from '@core/entity-api';

export type ProductOption = Pick<Product, 'id' | 'type' | 'name'>;

export interface OrderItemFormValue {
  product: ProductOption | null;
  startsAt: Date | null;
  passengers: number;
  pickupAddress: string;
  notes: string;
}

export interface CompleteOrderItemFormValue extends OrderItemFormValue {
  product: ProductOption;
  startsAt: Date;
}

const productOptionOf = (item: OrderItem): ProductOption => ({
  id: item.productId,
  type: item.productType,
  name: item.productName,
});

export const toOrderItemFormValue = (item: OrderItem): OrderItemFormValue => ({
  product: productOptionOf(item),
  startsAt: new Date(item.startsAt),
  passengers: item.passengers,
  pickupAddress: item.pickupAddress,
  notes: item.notes,
});

export const toCreateOrderItemRequest = (
  value: CompleteOrderItemFormValue,
): CreateOrderItemRequest => ({
  productId: value.product.id,
  startsAt: value.startsAt.toISOString(),
  passengers: value.passengers,
  pickupAddress: value.pickupAddress,
  notes: value.notes,
});

export const toUpdateOrderItemRequest = (
  value: EntityUpdate<CompleteOrderItemFormValue>,
): UpdateOrderItemRequest => ({ id: value.id, ...toCreateOrderItemRequest(value) });

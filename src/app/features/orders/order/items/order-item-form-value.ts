import { NonNullableFormBuilder, Validators } from '@angular/forms';
import {
  CreateOrderItemRequest,
  OrderItem,
  Product,
  UpdateOrderItemRequest,
} from '@core/api/models';

export type ProductOption = Pick<Product, 'id' | 'type' | 'name'>;

export const MIN_PASSENGERS = 1;
const MAX_PASSENGERS = 100;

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

export const orderItemFormGroup = (formBuilder: NonNullableFormBuilder) =>
  formBuilder.group({
    product: formBuilder.control<ProductOption | null>(null, Validators.required),
    startsAt: formBuilder.control<Date | null>(null, Validators.required),
    passengers: formBuilder.control<number>(MIN_PASSENGERS, [
      Validators.required,
      Validators.min(MIN_PASSENGERS),
      Validators.max(MAX_PASSENGERS),
    ]),
    pickupAddress: ['', [Validators.required, Validators.maxLength(300)]],
    notes: ['', [Validators.maxLength(1000)]],
  });

export type OrderItemFormGroup = ReturnType<typeof orderItemFormGroup>;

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
  meetingPointId: null,
  pickupAddress: value.pickupAddress,
  dropoffAddress: '',
  notes: value.notes,
});

export const toUpdateOrderItemRequest = (
  value: CompleteOrderItemFormValue & { id: string },
): UpdateOrderItemRequest => ({ id: value.id, ...toCreateOrderItemRequest(value) });

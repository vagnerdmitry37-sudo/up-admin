import { FormControl, NonNullableFormBuilder, Validators } from '@angular/forms';
import {
  CreateOrderItemRequest,
  OrderItem,
  Product,
  ProductDetails,
  ProductType,
  UpdateOrderItemRequest,
} from '@core/api/models';
import { parseISO } from 'date-fns';
import { toIsoDate, toTimeOfDay } from './order-item-departures';

export type ProductOption = Pick<Product, 'id' | 'type' | 'name'>;

export const MIN_PASSENGERS = 1;
const MAX_PASSENGERS = 100;
const MAX_ADDRESS_LENGTH = 300;

export interface OrderItemFormValue {
  productType: ProductType | null;
  product: ProductOption | null;
  departureDate: Date | null;
  departureTime: string | null;
  passengers: number;
  meetingPointId: string | null;
  pickupAddress: string;
  dropoffAddress: string;
  notes: string;
}

export interface CompleteOrderItemFormValue extends OrderItemFormValue {
  productType: ProductType;
  product: ProductOption;
  departureDate: Date;
  departureTime: string;
}

export const orderItemFormGroup = (formBuilder: NonNullableFormBuilder) =>
  formBuilder.group({
    productType: formBuilder.control<ProductType | null>(null, Validators.required),
    product: formBuilder.control<ProductOption | null>(null, Validators.required),
    departureDate: formBuilder.control<Date | null>(null, Validators.required),
    departureTime: formBuilder.control<string | null>(null, Validators.required),
    passengers: formBuilder.control<number>(MIN_PASSENGERS, [
      Validators.required,
      Validators.min(MIN_PASSENGERS),
      Validators.max(MAX_PASSENGERS),
    ]),
    meetingPointId: formBuilder.control<string | null>(
      { value: null, disabled: true },
      Validators.required,
    ),
    pickupAddress: formBuilder.control({ value: '', disabled: true }, [
      Validators.required,
      Validators.maxLength(MAX_ADDRESS_LENGTH),
    ]),
    dropoffAddress: formBuilder.control({ value: '', disabled: true }, [
      Validators.required,
      Validators.maxLength(MAX_ADDRESS_LENGTH),
    ]),
    notes: ['', [Validators.maxLength(1000)]],
  });

export type OrderItemFormGroup = ReturnType<typeof orderItemFormGroup>;

const setEnabled = (control: FormControl<unknown>, enabled: boolean) => {
  if (enabled) {
    control.enable();
  } else {
    control.disable();
  }
};

export const showPickupFieldsOf = (form: OrderItemFormGroup, product?: ProductDetails) => {
  setEnabled(form.controls.meetingPointId, product?.pickupKind === 'MeetingPoint');
  setEnabled(form.controls.pickupAddress, product?.pickupKind === 'Address');
  setEnabled(form.controls.dropoffAddress, product?.needsDropoff === true);
};

export const sentValueOf = (form: OrderItemFormGroup): CompleteOrderItemFormValue => ({
  ...(form.getRawValue() as CompleteOrderItemFormValue),
  meetingPointId: form.value.meetingPointId ?? null,
  pickupAddress: form.value.pickupAddress ?? '',
  dropoffAddress: form.value.dropoffAddress ?? '',
});

const productOptionOf = (item: OrderItem): ProductOption => ({
  id: item.productId,
  type: item.productType,
  name: item.productName,
});

export const toOrderItemFormValue = (item: OrderItem): OrderItemFormValue => ({
  productType: item.productType,
  product: productOptionOf(item),
  departureDate: parseISO(item.departureDate),
  departureTime: toTimeOfDay(item.departureTime),
  passengers: item.passengers,
  meetingPointId: item.meetingPointId ?? null,
  pickupAddress: item.pickupAddress,
  dropoffAddress: item.dropoffAddress,
  notes: item.notes,
});

export const toCreateOrderItemRequest = (
  value: CompleteOrderItemFormValue,
): CreateOrderItemRequest => ({
  productId: value.product.id,
  departureDate: toIsoDate(value.departureDate),
  departureTime: `${value.departureTime}:00`,
  passengers: value.passengers,
  meetingPointId: value.meetingPointId,
  pickupAddress: value.pickupAddress,
  dropoffAddress: value.dropoffAddress,
  notes: value.notes,
});

export const toUpdateOrderItemRequest = (
  value: CompleteOrderItemFormValue & { id: string },
): UpdateOrderItemRequest => ({ id: value.id, ...toCreateOrderItemRequest(value) });

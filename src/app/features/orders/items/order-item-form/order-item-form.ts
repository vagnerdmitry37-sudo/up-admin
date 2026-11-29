import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { OrderItem, Product } from '@core/api/models';
import { EntityForm } from '@shared/entity/entity-form/entity-form';
import { DateTimeField } from '@shared/form-fields/date-time-field/date-time-field';
import { NumberField } from '@shared/form-fields/number-field/number-field';
import { SearchField } from '@shared/form-fields/search-field/search-field';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { TextareaField } from '@shared/form-fields/textarea-field/textarea-field';
import { toOrderItemFormValue } from '../order-item-form-value';
import { OrderItemsService } from '../order-items.service';

const MIN_PASSENGERS = 1;
const MAX_PASSENGERS = 100;

@Component({
  selector: 'app-order-item-form',
  imports: [EntityForm, SearchField, NumberField, DateTimeField, TextField, TextareaField],
  templateUrl: './order-item-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderItemForm {
  readonly tabId = input<string>();
  readonly item = input<OrderItem>();
  readonly copyOf = input<OrderItem>();

  private readonly formBuilder = inject(NonNullableFormBuilder);

  protected readonly searchProducts = inject(OrderItemsService).searchProducts;
  protected readonly productLabel = (product: Product) => product.name;
  protected readonly minPassengers = MIN_PASSENGERS;
  protected readonly formValue = computed(() => {
    const item = this.item();
    return item ? toOrderItemFormValue(item) : undefined;
  });
  protected readonly copyValue = computed(() => {
    const copyOf = this.copyOf();
    return copyOf ? toOrderItemFormValue(copyOf) : undefined;
  });
  protected readonly form = this.formBuilder.group({
    product: this.formBuilder.control<Product | null>(null, Validators.required),
    startsAt: this.formBuilder.control<Date | null>(null, Validators.required),
    passengers: this.formBuilder.control<number>(MIN_PASSENGERS, [
      Validators.required,
      Validators.min(MIN_PASSENGERS),
      Validators.max(MAX_PASSENGERS),
    ]),
    pickupAddress: ['', [Validators.required, Validators.maxLength(300)]],
    notes: ['', [Validators.maxLength(1000)]],
  });
}

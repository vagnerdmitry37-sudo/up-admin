import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { DateTimeField } from '@shared/form-fields/date-time-field/date-time-field';
import { NumberField } from '@shared/form-fields/number-field/number-field';
import { SearchField } from '@shared/form-fields/search-field/search-field';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { TextareaField } from '@shared/form-fields/textarea-field/textarea-field';
import { FormLayout } from '@shared/form-layout/form-layout';
import { MIN_PASSENGERS, OrderItemFormGroup, ProductOption } from '../order-item-form-value';
import { OrderItemsService } from '../order-items.service';

@Component({
  selector: 'app-order-item-form',
  imports: [
    TranslocoPipe,
    FormLayout,
    SearchField,
    NumberField,
    DateTimeField,
    TextField,
    TextareaField,
  ],
  templateUrl: './order-item-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderItemForm {
  form = input.required<OrderItemFormGroup>();

  searchProducts = inject(OrderItemsService).searchProducts;
  productLabel = (product: ProductOption) => product.name;
  minPassengers = MIN_PASSENGERS;
}

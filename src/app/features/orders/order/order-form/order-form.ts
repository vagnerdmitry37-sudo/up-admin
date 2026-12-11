import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Customer } from '@core/api/models';
import { TranslocoPipe } from '@jsverse/transloco';
import { SearchField } from '@shared/form-fields/search-field/search-field';
import { FormLayout } from '@shared/form-layout/form-layout';
import { OrderFormGroup } from '../order-form-value';
import { OrderService } from '../order.service';

@Component({
  selector: 'app-order-form',
  imports: [TranslocoPipe, FormLayout, SearchField],
  templateUrl: './order-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderForm {
  form = input.required<OrderFormGroup>();

  searchCustomers = inject(OrderService).searchCustomers;
  customerLabel = (customer: Customer) => `${customer.name} · ${customer.email}`;
}

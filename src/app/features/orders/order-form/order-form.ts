import { ChangeDetectionStrategy, Component, inject, input, linkedSignal } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { Customer, Order, OrderItem } from '@core/api/models';
import { SearchField } from '@shared/form-fields/search-field/search-field';
import { EntityForm } from '@shared/entity/entity-form/entity-form';
import { registerOrderItemsActions } from '../items/order-items-actions';
import { OrderItemsTable } from '../items/order-items-table/order-items-table';
import { OrdersService } from '../orders.service';

export interface OrderFormValue {
  customer: Customer;
}

@Component({
  selector: 'app-order-form',
  imports: [SearchField, EntityForm, OrderItemsTable],
  templateUrl: './order-form.html',
  styleUrl: './order-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderForm {
  readonly tabId = input<string>();
  readonly shown = input(true);
  readonly order = input<Order>();

  private readonly formBuilder = inject(NonNullableFormBuilder);

  protected readonly searchCustomers = inject(OrdersService).searchCustomers;
  protected readonly customerLabel = (customer: Customer) => `${customer.name} · ${customer.email}`;
  protected readonly form = this.formBuilder.group({
    customer: this.formBuilder.control<Customer | null>(null, Validators.required),
  });
  protected readonly items = linkedSignal<OrderItem[]>(() => this.order()?.items ?? []);
  protected readonly selection = linkedSignal<OrderItem[]>(() => {
    this.items();
    return [];
  });

  constructor() {
    registerOrderItemsActions({
      orderId: () => this.order()?.id,
      selectedIds: () => this.selection().map((item) => item.id),
      active: this.shown,
      afterDelete: (order) => this.items.set(order.items),
    });
  }
}

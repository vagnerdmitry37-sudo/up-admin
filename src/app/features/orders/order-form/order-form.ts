import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { Customer, Order, OrderItem } from '@core/api/models';
import { SearchField } from '@shared/form-fields/search-field/search-field';
import { EntityForm } from '@shared/entity/entity-form/entity-form';
import { EntityList } from '@shared/entity/entity-list/entity-list';
import { FormSection } from '@shared/form-section/form-section';
import { orderItemColumns } from '../items/order-item-columns';
import { registerOrderItemsActions } from '../items/order-items-actions';
import { OrderItemsService } from '../items/order-items.service';
import { OrdersService } from '../orders.service';

export interface OrderFormValue {
  customer: Customer;
}

@Component({
  selector: 'app-order-form',
  imports: [SearchField, EntityForm, EntityList, FormSection],
  templateUrl: './order-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderForm {
  readonly tabId = input<string>();
  readonly shown = input(true);
  readonly order = input<Order>();
  readonly copyOf = input<Order>();

  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly orderItemsService = inject(OrderItemsService);
  private readonly itemList = viewChild(EntityList);

  protected readonly searchCustomers = inject(OrdersService).searchCustomers;
  protected readonly customerLabel = (customer: Customer) => `${customer.name} · ${customer.email}`;
  protected readonly form = this.formBuilder.group({
    customer: this.formBuilder.control<Customer | null>(null, Validators.required),
  });
  protected readonly itemColumns = orderItemColumns;
  protected readonly itemsApi = computed(() => {
    const orderId = this.order()?.id;
    return orderId ? this.orderItemsService.forOrder(orderId) : undefined;
  });
  protected readonly selection = signal<OrderItem[]>([]);

  constructor() {
    registerOrderItemsActions({
      orderId: () => this.order()?.id,
      itemsApi: this.itemsApi,
      selectedIds: () => this.selection().map((item) => item.id),
      active: this.shown,
      afterDelete: () => {
        this.selection.set([]);
        this.itemList()?.reload();
      },
    });
  }
}

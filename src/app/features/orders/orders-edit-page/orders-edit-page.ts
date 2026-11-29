import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Order } from '@core/api/models';
import { EntityEditPage } from '@shared/entity/entity-edit-page/entity-edit-page';
import { EntityUpdate } from '@shared/entity/entity-edit-page/entity-edit-page-actions';
import { OrderForm, OrderFormValue } from '../order-form/order-form';
import { OrdersService } from '../orders.service';

@Component({
  selector: 'app-orders-edit-page',
  imports: [EntityEditPage, OrderForm],
  templateUrl: './orders-edit-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdersEditPage {
  readonly ids = input<string>();

  private readonly ordersService = inject(OrdersService);

  protected readonly loadOrders = this.ordersService.get;
  protected readonly createOrders = (values: OrderFormValue[]) =>
    this.ordersService.create(
      values.map(({ customer }) => ({ customerId: customer.id, items: [] })),
    );
  protected readonly updateOrders = (values: EntityUpdate<OrderFormValue>[]) =>
    this.ordersService.update(values.map(({ id, customer }) => ({ id, customerId: customer.id })));
  protected readonly orderNumber = (order: Order) => order.number;
}

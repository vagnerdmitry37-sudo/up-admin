import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { CreateOrderRequest, Order, UpdateOrderRequest } from '@core/api/models';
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
  readonly copy = input<string>();

  protected readonly ordersService = inject(OrdersService);
  protected readonly toCreateOrder = ({ customer }: OrderFormValue): CreateOrderRequest => ({
    customerId: customer.id,
    items: [],
  });
  protected readonly toUpdateOrder = ({
    id,
    customer,
  }: EntityUpdate<OrderFormValue>): UpdateOrderRequest => ({ id, customerId: customer.id });
  protected readonly orderNumber = (order: Order) => order.number;
}

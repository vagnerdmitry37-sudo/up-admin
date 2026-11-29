import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { OrderItem } from '@core/api/models';
import { EntityEditPage } from '@shared/entity/entity-edit-page/entity-edit-page';
import { EntityUpdate } from '@shared/entity/entity-edit-page/entity-edit-page-actions';
import { OrderItemForm } from '../order-item-form/order-item-form';
import {
  CompleteOrderItemFormValue,
  toCreateOrderItemRequest,
  toUpdateOrderItemRequest,
} from '../order-item-form-value';
import { OrderItemsService } from '../order-items.service';

@Component({
  selector: 'app-order-items-edit-page',
  imports: [EntityEditPage, OrderItemForm],
  templateUrl: './order-items-edit-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderItemsEditPage {
  readonly ids = input<string>();
  readonly order = input<string>('');

  private readonly orderItemsService = inject(OrderItemsService);

  protected readonly loadItems = (ids: string[]) => this.orderItemsService.get(this.order(), ids);
  protected readonly createItems = (values: CompleteOrderItemFormValue[]) =>
    this.orderItemsService.create(this.order(), values.map(toCreateOrderItemRequest));
  protected readonly updateItems = (values: EntityUpdate<CompleteOrderItemFormValue>[]) =>
    this.orderItemsService.update(this.order(), values.map(toUpdateOrderItemRequest));
  protected readonly productName = (item: OrderItem) => item.productName;
}

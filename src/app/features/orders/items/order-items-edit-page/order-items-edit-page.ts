import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { OrderItem } from '@core/api/models';
import { EntityEditPage } from '@shared/entity/entity-edit-page/entity-edit-page';
import { OrderItemForm } from '../order-item-form/order-item-form';
import { OrderItemsService } from '../order-items.service';

@Component({
  selector: 'app-order-items-edit-page',
  imports: [EntityEditPage, OrderItemForm],
  templateUrl: './order-items-edit-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderItemsEditPage {
  readonly ids = input<string>();
  readonly copy = input<string>();
  readonly order = input<string>('');

  private readonly orderItemsService = inject(OrderItemsService);

  protected readonly itemsApi = computed(() => this.orderItemsService.forOrder(this.order()));
  protected readonly productName = (item: OrderItem) => item.productName;
}

import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { OrderItem } from '@core/api/models';
import { TableColumn } from '@shared/data-table/data-table';
import { EntityTable } from '@shared/entity/entity-table/entity-table';

@Component({
  selector: 'app-order-items-table',
  imports: [EntityTable],
  templateUrl: './order-items-table.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderItemsTable {
  readonly items = input.required<OrderItem[]>();
  readonly selection = model<OrderItem[]>([]);

  protected readonly columns: TableColumn<OrderItem>[] = [
    { header: 'Product', value: (item) => item.productName },
    { header: 'Starts at', value: (item) => new Date(item.startsAt).toLocaleString() },
    { header: 'Passengers', value: (item) => item.passengers, align: 'end' },
    { header: 'Pickup address', value: (item) => item.pickupAddress },
    { header: 'Total', value: (item) => item.totalPrice, align: 'end' },
  ];
}

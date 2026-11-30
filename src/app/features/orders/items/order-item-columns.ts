import { OrderItem } from '@core/api/models';
import { TableColumn } from '@shared/data-table/data-table';

export const orderItemColumns: TableColumn<OrderItem>[] = [
  { header: 'Product', value: (item) => item.productName },
  { header: 'Starts at', value: (item) => new Date(item.startsAt).toLocaleString() },
  { header: 'Passengers', value: (item) => item.passengers, align: 'end' },
  { header: 'Pickup address', value: (item) => item.pickupAddress },
  { header: 'Total', value: (item) => item.totalPrice, align: 'end' },
];

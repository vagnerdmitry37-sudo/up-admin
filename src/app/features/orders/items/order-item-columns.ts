import { OrderItem } from '@core/api/models';
import { TableColumn } from '@shared/data-table/data-table';
import { formatMoney } from '@shared/money';

export const orderItemColumns = (currencyCode: string | undefined): TableColumn<OrderItem>[] => [
  { header: 'Product', value: (item) => item.productName },
  { header: 'Starts at', value: (item) => new Date(item.startsAt).toLocaleString() },
  { header: 'Passengers', value: (item) => item.passengers, align: 'end' },
  { header: 'Pickup address', value: (item) => item.pickupAddress },
  {
    header: 'Unit price',
    value: (item) => (currencyCode ? formatMoney(item.unitPrice, currencyCode) : item.unitPrice),
    align: 'end',
  },
  {
    header: 'Total',
    value: (item) => (currencyCode ? formatMoney(item.totalPrice, currencyCode) : item.totalPrice),
    align: 'end',
  },
];

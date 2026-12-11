import { OrderItem } from '@core/api/models';
import { TableColumn } from '@shared/data-table/data-table';

export const orderItemColumns = (languageCode: () => string): TableColumn<OrderItem>[] => [
  { header: 'fields.product', value: (item) => item.productName },
  {
    header: 'fields.startsAt',
    value: (item) => new Date(item.startsAt).toLocaleString(languageCode()),
  },
  { header: 'fields.passengers', value: (item) => item.passengers, align: 'end' },
  { header: 'fields.pickupAddress', value: (item) => item.pickupAddress },
  { header: 'fields.total', value: (item) => item.totalPrice, align: 'end' },
];

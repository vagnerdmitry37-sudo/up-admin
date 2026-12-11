import { OrderItem } from '@core/api/models';
import { Localize } from '@core/interface-language/localize';
import { TableColumn } from '@shared/data-table/data-table';

export const orderItemColumns = (localize: Localize): TableColumn<OrderItem>[] => [
  { header: 'fields.product', value: (item) => item.productName },
  {
    header: 'fields.startsAt',
    value: (item) => localize.dateTime(item.startsAt),
  },
  { header: 'fields.passengers', value: (item) => localize.number(item.passengers), align: 'end' },
  { header: 'fields.pickupAddress', value: (item) => item.pickupAddress },
  { header: 'fields.total', value: (item) => localize.number(item.totalPrice), align: 'end' },
];

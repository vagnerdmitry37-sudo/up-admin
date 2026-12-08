import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Customer } from '@core/api/models';
import { TableColumn } from '@shared/data-table/data-table';
import { EntityList } from '@shared/entity/entity-list/entity-list';
import { CustomersService } from '../customers.service';

@Component({
  selector: 'app-customers-page',
  imports: [EntityList],
  templateUrl: './customers-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomersPage {
  protected readonly customersService = inject(CustomersService);

  protected readonly columns: TableColumn<Customer>[] = [
    { header: 'Name', value: (customer) => customer.name },
    { header: 'Email', value: (customer) => customer.email },
    { header: 'Phone', value: (customer) => customer.phone },
    { header: 'Created', value: (customer) => customer.createdAt },
  ];
}

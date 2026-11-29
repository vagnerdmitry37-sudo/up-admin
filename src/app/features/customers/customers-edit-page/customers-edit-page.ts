import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Customer } from '@core/api/models';
import { EntityEditPage } from '@shared/entity/entity-edit-page/entity-edit-page';
import { CustomerForm } from '../customer-form/customer-form';
import { CustomersService } from '../customers.service';

@Component({
  selector: 'app-customers-edit-page',
  imports: [EntityEditPage, CustomerForm],
  templateUrl: './customers-edit-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomersEditPage {
  readonly ids = input<string>();

  private readonly customersService = inject(CustomersService);

  protected readonly loadCustomers = this.customersService.get;
  protected readonly createCustomers = this.customersService.create;
  protected readonly updateCustomers = this.customersService.update;
  protected readonly customerName = (customer: Customer) => customer.name;
}

import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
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
  id = input<string>();
  copy = input<string>();

  customersService = inject(CustomersService);
}

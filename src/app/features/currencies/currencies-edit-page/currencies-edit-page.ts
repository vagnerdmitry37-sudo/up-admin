import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { EntityEditPage } from '@shared/entity/entity-edit-page/entity-edit-page';
import { CurrencyForm } from '../currency-form/currency-form';
import { CurrenciesService } from '../currencies.service';

@Component({
  selector: 'app-currencies-edit-page',
  imports: [EntityEditPage, CurrencyForm],
  templateUrl: './currencies-edit-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CurrenciesEditPage {
  readonly id = input<string>();
  readonly copy = input<string>();

  protected readonly currenciesService = inject(CurrenciesService);
}

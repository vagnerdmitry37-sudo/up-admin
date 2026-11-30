import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Currency } from '@core/api/models';
import { TableColumn } from '@shared/data-table/data-table';
import { EntityPage } from '@shared/entity/entity-page/entity-page';
import { CurrenciesService } from '../currencies.service';

@Component({
  selector: 'app-currencies-page',
  imports: [EntityPage],
  templateUrl: './currencies-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CurrenciesPage {
  protected readonly currenciesService = inject(CurrenciesService);

  protected readonly columns: TableColumn<Currency>[] = [
    { header: 'Code', value: (currency) => currency.code },
    { header: 'Name', value: (currency) => currency.name },
    { header: 'Symbol', value: (currency) => currency.symbol },
    { header: 'Rate', value: (currency) => String(currency.rate) },
    { header: 'Base', value: (currency) => (currency.isBase ? 'Base' : '') },
    { header: 'Created', value: (currency) => currency.createdAt },
  ];
}

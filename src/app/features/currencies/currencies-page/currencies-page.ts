import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { NonNullableFormBuilder } from '@angular/forms';
import { Currency } from '@core/api/models';
import { TableColumn } from '@shared/data-table/data-table';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';
import { EntityForm } from '@shared/entity/entity-form/entity-form';
import { EntityPage } from '@shared/entity/entity-page/entity-page';
import { loadedListApi } from '@shared/entity/loaded-list-api';
import { FormSection } from '@shared/form-section/form-section';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { CurrenciesService } from '../currencies.service';
import { registerCurrenciesPageActions } from './currencies-page-actions';

@Component({
  selector: 'app-currencies-page',
  imports: [EntityForm, EntityPage, FormSection, SelectField],
  providers: [EntityDrafts],
  templateUrl: './currencies-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CurrenciesPage {
  protected readonly currenciesService = inject(CurrenciesService);
  private readonly formBuilder = inject(NonNullableFormBuilder);

  protected readonly columns: TableColumn<Currency>[] = [
    { header: 'Code', value: (currency) => currency.code },
    { header: 'Name', value: (currency) => currency.name },
    { header: 'Symbol', value: (currency) => currency.symbol },
    { header: 'Rate', value: (currency) => String(currency.rate) },
    { header: 'Created', value: (currency) => currency.createdAt },
  ];

  protected readonly currencies = this.currenciesService.currencies();
  protected readonly listApi = loadedListApi(this.currencies, this.currenciesService.api.delete);
  private readonly items = computed(() =>
    this.currencies.hasValue() ? this.currencies.value().items : [],
  );
  protected readonly currencyOptions = computed(() =>
    this.items().map((currency) => ({
      label: `${currency.code} · ${currency.name}`,
      value: currency.id,
    })),
  );
  protected readonly baseCurrency = computed(() => {
    const base = this.items().find((currency) => currency.isBase);
    return base ? { currencyId: base.id } : undefined;
  });
  protected readonly form = this.formBuilder.group({ currencyId: [''] });

  constructor() {
    registerCurrenciesPageActions({
      saveBaseCurrency: async () => {
        await this.currenciesService.updateBaseCurrency(this.form.getRawValue());
        this.currencies.reload();
      },
    });
  }
}

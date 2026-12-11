import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { NonNullableFormBuilder } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { Currency } from '@core/api/models';
import { TranslocoPipe } from '@jsverse/transloco';
import { ActionService } from '@shared/actions/action.service';
import { DataTable, TableColumn, TableRowMove } from '@shared/data-table/data-table';
import { lazyRows } from '@shared/data-table/lazy-rows';
import { EmptyState } from '@shared/empty-state/empty-state';
import { formDraft } from '@shared/form-draft/form-draft';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { FormLayout } from '@shared/form-layout/form-layout';
import { FormSection } from '@shared/form-section/form-section';
import { CurrenciesService } from '../currencies.service';

@Component({
  selector: 'app-currencies-page',
  imports: [TranslocoPipe, DataTable, EmptyState, FormLayout, FormSection, SelectField],
  templateUrl: './currencies-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CurrenciesPage {
  private currenciesService = inject(CurrenciesService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  columns: TableColumn<Currency>[] = [
    { header: 'fields.code', value: (currency) => currency.code },
    { header: 'fields.name', value: (currency) => currency.name },
    { header: 'fields.symbol', value: (currency) => currency.symbol },
    { header: 'fields.rate', value: (currency) => String(currency.rate) },
    { header: 'fields.created', value: (currency) => currency.createdAt },
  ];

  selection = signal<Currency[]>([]);
  rows = lazyRows<Currency>(() => this.currenciesService.list);
  loading = this.rows.isLoading;

  currencies = this.currenciesService.currencies();
  private items = computed(() => (this.currencies.hasValue() ? this.currencies.value().items : []));
  currencyOptions = computed(() =>
    this.items().map((currency) => ({
      label: `${currency.code} · ${currency.name}`,
      value: currency.id,
    })),
  );
  baseCurrency = computed(() => this.items().find((currency) => currency.isBase));
  form = inject(NonNullableFormBuilder).group({ currencyId: [''] });
  private draft = formDraft(() => this.form);

  private selectedIds = computed(() => this.selection().map((currency) => currency.id));
  private selectedId = computed(() =>
    this.selectedIds().length === 1 ? this.selectedIds()[0] : undefined,
  );
  private hasSelection = computed(() => this.selectedIds().length > 0);
  private hasOneSelected = computed(() => this.selectedId() !== undefined);
  private hasNoSelection = computed(() => this.selectedIds().length === 0);

  constructor() {
    effect(() => {
      const baseCurrency = this.baseCurrency();
      if (!baseCurrency) return;
      untracked(() => this.draft.reset({ currencyId: baseCurrency.id }));
    });

    inject(ActionService).register(() => ({
      create: { link: this.createLink, visible: this.hasNoSelection },
      edit: { link: this.editLink, visible: this.hasOneSelected },
      delete: { run: this.deleteSelected, visible: this.hasSelection },
      save: { run: this.saveBaseCurrency, visible: this.draft.canSave },
    }));
  }

  move = ({ row, target }: TableRowMove<Currency>) =>
    this.currenciesService.move(row.id, target.id).catch(() => this.rows.reload());

  private editorLink = (queryParams: Params) =>
    this.router.createUrlTree(['editor'], { relativeTo: this.route, queryParams });

  private createLink = () => this.editorLink({});

  private editLink = () => {
    const id = this.selectedId();
    return id ? this.editorLink({ id }) : null;
  };

  private reload = () => {
    this.rows.reload();
    this.currencies.reload();
  };

  private deleteSelected = async () => {
    const ids = this.selectedIds();
    if (ids.length === 0) return;
    await this.currenciesService.delete(ids);
    this.selection.set([]);
    this.reload();
  };

  private saveBaseCurrency = async () => {
    await this.currenciesService.updateBaseCurrency(this.form.getRawValue());
    this.reload();
  };
}

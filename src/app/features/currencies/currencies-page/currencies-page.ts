import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { Currency } from '@core/api/models';
import { TranslocoPipe } from '@jsverse/transloco';
import { injectLocalize } from '@core/interface-language/localize';
import { ActionService } from '@shared/actions/action.service';
import { DataTable, TableColumn, TableRowMove } from '@shared/data-table/data-table';
import { lazyRows } from '@shared/data-table/lazy-rows';
import { EmptyState } from '@shared/empty-state/empty-state';
import { CurrenciesService } from '../currencies.service';

@Component({
  selector: 'app-currencies-page',
  imports: [TranslocoPipe, DataTable, EmptyState],
  templateUrl: './currencies-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CurrenciesPage {
  private localize = injectLocalize();
  private currenciesService = inject(CurrenciesService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  selection = signal<Currency[]>([]);
  rows = lazyRows<Currency>(() => this.currenciesService.list);
  loading = this.rows.isLoading;

  currencies = this.currenciesService.currencies();
  private items = computed(() => (this.currencies.hasValue() ? this.currencies.value().items : []));
  baseCurrencyId = computed(() => this.items().find((currency) => currency.isBase)?.id);
  baseCurrencyControl = new FormControl('', { nonNullable: true });

  columns: TableColumn<Currency>[] = [
    {
      header: 'fields.base',
      radio: { control: this.baseCurrencyControl, value: (currency) => currency.id },
    },
    { header: 'fields.code', value: (currency) => currency.code },
    { header: 'fields.name', value: (currency) => currency.name },
    { header: 'fields.symbol', value: (currency) => currency.symbol },
    { header: 'fields.rate', value: (currency) => this.localize.number(currency.rate) },
  ];

  private selectedIds = computed(() => this.selection().map((currency) => currency.id));
  private selectedId = computed(() =>
    this.selectedIds().length === 1 ? this.selectedIds()[0] : undefined,
  );
  private hasSelection = computed(() => this.selectedIds().length > 0);
  private hasOneSelected = computed(() => this.selectedId() !== undefined);
  private hasNoSelection = computed(() => this.selectedIds().length === 0);

  constructor() {
    effect(() => {
      const id = this.baseCurrencyId();
      untracked(() => this.showSavedBaseCurrency(id));
    });

    this.baseCurrencyControl.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((id) => this.saveBaseCurrency(id));

    inject(ActionService).register(() => ({
      create: { link: this.createLink, visible: this.hasNoSelection },
      edit: { link: this.editLink, visible: this.hasOneSelected },
      delete: { run: this.deleteSelected, visible: this.hasSelection },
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

  private showSavedBaseCurrency = (id: string | undefined) =>
    this.baseCurrencyControl.reset(id ?? '', { emitEvent: false });

  private saveBaseCurrency = async (id: string) => {
    if (!id || id === this.baseCurrencyId()) return;
    this.baseCurrencyControl.disable({ emitEvent: false });
    try {
      await this.currenciesService.updateBaseCurrency({ currencyId: id });
      this.reload();
    } catch {
      this.showSavedBaseCurrency(this.baseCurrencyId());
    } finally {
      this.baseCurrencyControl.enable({ emitEvent: false });
    }
  };
}

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { NonNullableFormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ActionService } from '@shared/actions/action.service';
import { formDraft } from '@shared/form-draft/form-draft';
import { CurrencyForm } from '../currency-form/currency-form';
import {
  CompleteCurrencyFormValue,
  currencyFormGroup,
  toCurrencyFormValue,
} from '../currency-form-value';
import { CurrencyService } from '../currency.service';

@Component({
  selector: 'app-currency-page',
  imports: [CurrencyForm],
  templateUrl: './currency-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CurrencyPage {
  id = input<string>();

  private currencyService = inject(CurrencyService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  currency = this.currencyService.currency(this.id);
  loaded = computed(() => !this.id() || this.currency.hasValue());

  form = currencyFormGroup(inject(NonNullableFormBuilder));
  private draft = formDraft(() => this.form);

  constructor() {
    effect(() => {
      if (!this.currency.hasValue()) return;
      const currency = this.currency.value();
      untracked(() => {
        const { rate } = this.form.controls;
        if (currency.isBase) {
          rate.disable();
        } else {
          rate.enable();
        }
        this.draft.reset(toCurrencyFormValue(currency));
      });
    });

    inject(ActionService).register(() => ({
      save: {
        run: this.save,
        visible: this.draft.canSave,
      },
    }));
  }

  private save = async () => {
    if (!this.form.valid) return;
    const value = this.form.getRawValue() as CompleteCurrencyFormValue;
    const id = this.currency.value()?.id;
    const saved = id
      ? await this.currencyService.update({ ...value, id })
      : await this.currencyService.create(value);
    if (!saved) return;
    this.currency.set(saved);
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { id: saved.id },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  };
}

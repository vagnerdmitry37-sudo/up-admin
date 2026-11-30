import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { Currency } from '@core/api/models';
import { NumberField } from '@shared/form-fields/number-field/number-field';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { EntityForm } from '@shared/entity/entity-form/entity-form';

export interface CurrencyFormValue {
  code: string;
  name: string;
  symbol: string;
  rate: number | null;
}

@Component({
  selector: 'app-currency-form',
  imports: [NumberField, TextField, EntityForm],
  templateUrl: './currency-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CurrencyForm {
  readonly tabId = input<string>();
  readonly currency = input<Currency>();
  readonly copyOf = input<Currency>();

  private readonly formBuilder = inject(NonNullableFormBuilder);

  protected readonly form = this.formBuilder.group({
    code: ['', [Validators.required, Validators.pattern('^[A-Z]{3}$')]],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    symbol: ['', [Validators.required, Validators.maxLength(5)]],
    rate: this.formBuilder.control<number | null>(null, [
      Validators.required,
      Validators.min(0.000001),
    ]),
  });
  private readonly savedAsBase = computed(() => this.currency()?.isBase ?? false);

  constructor() {
    effect(() => {
      const { rate } = this.form.controls;
      if (this.savedAsBase()) {
        rate.disable();
      } else {
        rate.enable();
      }
    });
  }
}

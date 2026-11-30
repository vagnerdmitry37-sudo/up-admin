import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { Currency } from '@core/api/models';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { ToggleField } from '@shared/form-fields/toggle-field/toggle-field';
import { EntityForm } from '@shared/entity/entity-form/entity-form';

export interface CurrencyFormValue {
  code: string;
  name: string;
  symbol: string;
  isBase: boolean;
}

@Component({
  selector: 'app-currency-form',
  imports: [TextField, ToggleField, EntityForm],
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
    isBase: [false],
  });
  protected readonly savedAsBase = computed(() => this.currency()?.isBase ?? false);
  protected readonly copyValue = computed(() => {
    const copyOf = this.copyOf();
    return copyOf ? { ...copyOf, isBase: false } : undefined;
  });

  constructor() {
    effect(() => {
      const isBase = this.form.controls.isBase;
      if (this.savedAsBase()) {
        isBase.disable();
      } else {
        isBase.enable();
      }
    });
  }
}

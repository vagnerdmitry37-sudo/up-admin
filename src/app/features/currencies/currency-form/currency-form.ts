import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { Currency } from '@core/api/models';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { EntityForm } from '@shared/entity/entity-form/entity-form';

export interface CurrencyFormValue {
  code: string;
  name: string;
  symbol: string;
}

@Component({
  selector: 'app-currency-form',
  imports: [TextField, EntityForm],
  templateUrl: './currency-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CurrencyForm {
  readonly tabId = input<string>();
  readonly currency = input<Currency>();
  readonly copyOf = input<Currency>();

  private readonly formBuilder = inject(NonNullableFormBuilder);

  protected readonly form = this.formBuilder.group({
    code: ['', [Validators.required, Validators.pattern(/^[A-Z]{3}$/)]],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    symbol: ['', [Validators.required, Validators.maxLength(5)]],
  });
}

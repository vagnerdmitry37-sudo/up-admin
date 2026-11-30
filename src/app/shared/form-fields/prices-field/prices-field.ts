import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormsModule } from '@angular/forms';
import { IftaLabel } from '@openng/optimus-ui/iftalabel';
import { InputNumber } from '@openng/optimus-ui/inputnumber';
import { startWith, switchMap } from 'rxjs';
import { FormField, formFieldHost } from '../form-field';

export interface PriceCurrency {
  id: string;
  code: string;
}

export interface Price {
  currencyId: string;
  amount: number;
}

const withAmount = (prices: Price[], currencyId: string, amount: number | null): Price[] => {
  if (amount === null) {
    return prices.filter((price) => price.currencyId !== currencyId);
  }
  return prices.some((price) => price.currencyId === currencyId)
    ? prices.map((price) => (price.currencyId === currencyId ? { currencyId, amount } : price))
    : [...prices, { currencyId, amount }];
};

@Component({
  selector: 'app-prices-field',
  imports: [FormsModule, IftaLabel, InputNumber],
  hostDirectives: [formFieldHost],
  templateUrl: './prices-field.html',
  styleUrl: './prices-field.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PricesField {
  readonly currencies = input.required<PriceCurrency[]>();

  protected readonly field = inject(FormField);

  private readonly control = computed(() => this.field.control() as FormControl<Price[]>);
  private readonly prices = toSignal(
    toObservable(this.control).pipe(
      switchMap((control) => control.valueChanges.pipe(startWith(control.value))),
    ),
    { initialValue: [] },
  );

  protected readonly amountOf = (currencyId: string) =>
    this.prices().find((price) => price.currencyId === currencyId)?.amount ?? null;

  setAmount(currencyId: string, amount: number | null): void {
    const control = this.control();
    control.setValue(withAmount(control.value, currencyId, amount));
    control.markAsDirty();
  }

  protected readonly touch = () => this.control().markAsTouched();
}

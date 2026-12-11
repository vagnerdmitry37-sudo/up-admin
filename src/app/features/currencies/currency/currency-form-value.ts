import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { CreateCurrencyRequest, Currency, UpdateCurrencyRequest } from '@core/api/models';

export interface CurrencyFormValue {
  code: string;
  name: string;
  symbol: string;
  rate: number | null;
}

export interface CompleteCurrencyFormValue extends CurrencyFormValue {
  rate: number;
}

export const currencyFormGroup = (formBuilder: NonNullableFormBuilder) =>
  formBuilder.group({
    code: ['', [Validators.required, Validators.pattern('^[A-Z]{3}$')]],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    symbol: ['', [Validators.required, Validators.maxLength(5)]],
    rate: formBuilder.control<number | null>(null, [Validators.required, Validators.min(0.000001)]),
  });

export type CurrencyFormGroup = ReturnType<typeof currencyFormGroup>;

export const toCurrencyFormValue = ({ code, name, symbol, rate }: Currency): CurrencyFormValue => ({
  code,
  name,
  symbol,
  rate,
});

export const toCreateCurrencyRequest = ({
  code,
  name,
  symbol,
  rate,
}: CompleteCurrencyFormValue): CreateCurrencyRequest => ({ code, name, symbol, rate });

export const toUpdateCurrencyRequest = (
  value: CompleteCurrencyFormValue & { id: string },
): UpdateCurrencyRequest => ({ id: value.id, ...toCreateCurrencyRequest(value) });

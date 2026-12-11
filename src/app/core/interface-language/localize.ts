import { inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { localeOf } from './languages';

const MINUTES_PER_HOUR = 60;
const PRICE_DECIMALS = 2;

export interface Localize {
  dateTime: (isoDateTime: string) => string;
  money: (amount: number, currencyCode: string) => string;
  price: (amount: number) => string;
  number: (value: number) => string;
  duration: (minutes: number) => string;
  locale: () => string;
}

export const injectLocalize = (): Localize => {
  const translocoService = inject(TranslocoService);
  const localeService = inject(TranslocoLocaleService);
  const locale = () => localeOf(translocoService.activeLang());

  return {
    dateTime: (isoDateTime) =>
      localeService.localizeDate(isoDateTime, locale(), {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
    money: (amount, currencyCode) =>
      localeService.localizeNumber(amount, 'currency', locale(), { currency: currencyCode }),
    price: (amount) =>
      localeService.localizeNumber(amount, 'decimal', locale(), {
        minimumFractionDigits: PRICE_DECIMALS,
        maximumFractionDigits: PRICE_DECIMALS,
      }),
    number: (value) => localeService.localizeNumber(value, 'decimal', locale()),
    duration: (minutes) =>
      new Intl.DurationFormat(locale(), {
        style: 'short',
        minutesDisplay: minutes === 0 ? 'always' : 'auto',
      }).format({
        hours: Math.floor(minutes / MINUTES_PER_HOUR),
        minutes: minutes % MINUTES_PER_HOUR,
      }),
    locale,
  };
};

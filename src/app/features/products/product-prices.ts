import { Currency, ProductPrice } from '@core/api/models';
import { formatMoney } from '@shared/money';

export const formatPrices = (prices: ProductPrice[], currencies: Currency[]) =>
  prices
    .flatMap((price) => {
      const currency = currencies.find((each) => each.id === price.currencyId);
      return currency ? [formatMoney(price.amount, currency.code)] : [];
    })
    .join(' · ');

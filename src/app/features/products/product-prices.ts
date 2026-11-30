import { ProductPrice } from '@core/api/models';

export const formatPrices = (prices: ProductPrice[]) =>
  prices.map((price) => `${price.currencySymbol}${price.amount.toFixed(2)}`).join(' · ');

export const formatMoney = (amount: number, currencyCode: string) =>
  new Intl.NumberFormat(undefined, { style: 'currency', currency: currencyCode }).format(amount);

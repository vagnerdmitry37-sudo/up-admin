import { computed, inject } from '@angular/core';
import { ApiClient } from '@core/api-client';
import { API_BASE_URL } from '@core/api-base-url';
import { CurrenciesPageResponse } from '@core/api/models';

const MAX_CURRENCIES = 200;

export const currencyList = () => {
  const url = `${inject(API_BASE_URL)}/currencies?rows=${MAX_CURRENCIES}`;
  const currencies = inject(ApiClient).resource<CurrenciesPageResponse>(() => url);
  return computed(() => currencies.value()?.items ?? []);
};

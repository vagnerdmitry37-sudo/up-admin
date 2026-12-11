import { Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./currencies-page/currencies-page').then((m) => m.CurrenciesPage),
  },
  {
    path: 'editor',
    title: 'pages.editor',
    loadComponent: () =>
      import('./currency/currency-page/currency-page').then((m) => m.CurrencyPage),
  },
];

export default routes;

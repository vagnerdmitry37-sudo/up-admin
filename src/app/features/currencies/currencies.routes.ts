import { Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./currencies-page/currencies-page').then((m) => m.CurrenciesPage),
  },
  {
    path: 'editor',
    title: 'Editor',
    loadComponent: () =>
      import('./currencies-edit-page/currencies-edit-page').then((m) => m.CurrenciesEditPage),
  },
];

export default routes;

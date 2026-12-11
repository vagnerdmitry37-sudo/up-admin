import { Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./customers-page/customers-page').then((m) => m.CustomersPage),
  },
  {
    path: 'editor',
    title: 'pages.editor',
    loadComponent: () =>
      import('./customer/customer-page/customer-page').then((m) => m.CustomerPage),
  },
];

export default routes;

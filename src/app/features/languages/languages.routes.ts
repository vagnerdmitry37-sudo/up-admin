import { Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./languages-page/languages-page').then((m) => m.LanguagesPage),
  },
  {
    path: 'editor',
    title: 'Editor',
    loadComponent: () =>
      import('./languages-edit-page/languages-edit-page').then((m) => m.LanguagesEditPage),
  },
];

export default routes;

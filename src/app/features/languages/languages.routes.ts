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
      import('./language/language-page/language-page').then((m) => m.LanguagePage),
  },
];

export default routes;

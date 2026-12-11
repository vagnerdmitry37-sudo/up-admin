import { Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./content-languages-page/content-languages-page').then((m) => m.ContentLanguagesPage),
  },
  {
    path: 'editor',
    title: 'pages.editor',
    loadComponent: () =>
      import('./content-language/content-language-page/content-language-page').then(
        (m) => m.ContentLanguagePage,
      ),
  },
];

export default routes;

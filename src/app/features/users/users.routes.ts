import { Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./users-page/users-page').then((m) => m.UsersPage),
  },
  {
    path: 'editor',
    title: 'pages.editor',
    loadComponent: () => import('./user-page/user-page').then((m) => m.UserPage),
  },
];

export default routes;

import { Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./vehicles-page/vehicles-page').then((m) => m.VehiclesPage),
  },
  {
    path: 'editor',
    title: 'Editor',
    loadComponent: () =>
      import('./vehicles-edit-page/vehicles-edit-page').then((m) => m.VehiclesEditPage),
  },
];

export default routes;

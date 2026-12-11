import { Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./vehicles-page/vehicles-page').then((m) => m.VehiclesPage),
  },
  {
    path: 'editor',
    title: 'Editor',
    loadComponent: () => import('./vehicle/vehicle-page/vehicle-page').then((m) => m.VehiclePage),
  },
];

export default routes;

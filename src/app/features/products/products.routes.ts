import { Routes } from '@angular/router';
import { UpQueryParams } from '@core/back-action';

const backToProduct: UpQueryParams = ({ product }) => ({ id: product });

const backToPlan: UpQueryParams = ({ product }) => ({ product });

const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./products-page/products-page').then((m) => m.ProductsPage),
  },
  {
    path: 'editor',
    title: 'Editor',
    loadComponent: () => import('./products-editor/products-editor').then((m) => m.ProductsEditor),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./products-edit-page/products-edit-page').then((m) => m.ProductsEditPage),
      },
      {
        path: 'plan',
        title: 'Plan',
        data: { entity: 'plan-step', upQueryParams: backToProduct },
        children: [
          {
            path: '',
            loadComponent: () => import('./plan/plan-page/plan-page').then((m) => m.PlanPage),
          },
          {
            path: 'editor',
            title: 'Editor',
            data: { upQueryParams: backToPlan },
            loadComponent: () =>
              import('./plan/plan-edit-page/plan-edit-page').then((m) => m.PlanEditPage),
          },
        ],
      },
      {
        path: 'schedule',
        title: 'Schedule',
        data: { upQueryParams: backToProduct },
        loadComponent: () =>
          import('./schedule/schedule-page/schedule-page').then((m) => m.SchedulePage),
      },
    ],
  },
];

export default routes;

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
            loadComponent: () =>
              import('./plan-steps/plan-steps-page/plan-steps-page').then((m) => m.PlanStepsPage),
          },
          {
            path: 'editor',
            title: 'Editor',
            data: { upQueryParams: backToPlan },
            loadComponent: () =>
              import('./plan-steps/plan-steps-edit-page/plan-steps-edit-page').then(
                (m) => m.PlanStepsEditPage,
              ),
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

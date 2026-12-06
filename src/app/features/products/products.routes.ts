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
          import('./mvp-schedule/mvp-schedule-page/mvp-schedule-page').then(
            (m) => m.MvpSchedulePage,
          ),
      },
      {
        path: 'schedule-2',
        title: 'Schedule 2',
        data: { upQueryParams: backToProduct },
        loadComponent: () =>
          import('./mvp-schedule-2/mvp-schedule-2-page/mvp-schedule-2-page').then(
            (m) => m.MvpSchedule2Page,
          ),
      },
    ],
  },
];

export default routes;

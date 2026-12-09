import { Routes } from '@angular/router';
import { UpQueryParams } from '@core/back-action';

const keepProduct: UpQueryParams = ({ productId }) => ({ productId });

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
          import('./details/details-page/details-page').then((m) => m.DetailsPage),
      },
      {
        path: 'plan',
        title: 'Plan',
        data: { upQueryParams: keepProduct },
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./plan-steps/plan-steps-page/plan-steps-page').then((m) => m.PlanStepsPage),
          },
          {
            path: 'editor',
            title: 'Editor',
            data: { upQueryParams: keepProduct },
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
        data: { upQueryParams: keepProduct },
        loadComponent: () =>
          import('./schedules/schedule-page/schedule-page').then((m) => m.SchedulePage),
      },
    ],
  },
];

export default routes;

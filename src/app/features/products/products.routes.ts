import { Routes } from '@angular/router';
import { UpQueryParams } from '@core/back-action';
import { provideProductsEditorActions } from './products-editor-actions';

const keepProduct: UpQueryParams = ({ id }) => ({ id });

const routes: Routes = [
  {
    path: '',
    providers: [provideProductsEditorActions()],
    children: [
      {
        path: '',
        loadComponent: () => import('./products-page/products-page').then((m) => m.ProductsPage),
      },
      {
        path: 'details',
        title: 'Details',
        loadComponent: () =>
          import('./details/details-page/details-page').then((m) => m.DetailsPage),
      },
      {
        path: 'plan-steps',
        title: 'Plan',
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
        loadComponent: () =>
          import('./schedules/schedule-page/schedule-page').then((m) => m.SchedulePage),
      },
    ],
  },
];

export default routes;

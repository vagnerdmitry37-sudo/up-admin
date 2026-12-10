import { Route, Routes } from '@angular/router';
import { UpQueryParams } from '@core/back-action';
import { PAGE_DATA_KEY } from '@core/page-data';
import { productPageResolver } from './details/product-page.resolver';
import { provideProductsEditorActions } from './products-editor-actions';

const keepProduct: UpQueryParams = ({ id }) => ({ id });

const productPage: Route = {
  resolve: { [PAGE_DATA_KEY]: productPageResolver },
  runGuardsAndResolvers: 'always',
};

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
        path: '',
        loadComponent: () => import('./product-layout/product-layout').then((m) => m.ProductLayout),
        children: [
          {
            path: 'details',
            title: 'Details',
            ...productPage,
            loadComponent: () =>
              import('./details/details-page/details-page').then((m) => m.DetailsPage),
          },
          {
            path: 'plan-steps',
            title: 'Plan',
            ...productPage,
            children: [
              {
                path: '',
                loadComponent: () =>
                  import('./plan-steps/plan-steps-page/plan-steps-page').then(
                    (m) => m.PlanStepsPage,
                  ),
              },
              {
                path: 'editor',
                title: 'Editor',
                data: { upQueryParams: keepProduct },
                loadComponent: () =>
                  import('./plan-steps/plan-step-page/plan-step-page').then((m) => m.PlanStepPage),
              },
            ],
          },
          {
            path: 'schedule',
            title: 'Schedule',
            ...productPage,
            loadComponent: () =>
              import('./schedules/schedule-page/schedule-page').then((m) => m.SchedulePage),
          },
        ],
      },
    ],
  },
];

export default routes;

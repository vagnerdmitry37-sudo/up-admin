import { ActivatedRouteSnapshot, Routes } from '@angular/router';
import { UpQueryParams } from '@core/back-action';
import { productPageResolver } from './product-page.resolver';
import { ProductState } from './product-state.service';
import { provideProductsEditorActions } from './products-editor-actions';

const DETAILS_PATH = 'details';

const needsFreshProduct = (from: ActivatedRouteSnapshot, to: ActivatedRouteSnapshot) =>
  to.firstChild?.routeConfig?.path === DETAILS_PATH ||
  from.queryParams['id'] !== to.queryParams['id'];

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
        path: '',
        providers: [ProductState],
        resolve: { page: productPageResolver },
        runGuardsAndResolvers: needsFreshProduct,
        loadComponent: () => import('./product-layout/product-layout').then((m) => m.ProductLayout),
        children: [
          {
            path: DETAILS_PATH,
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
            loadComponent: () =>
              import('./schedules/schedule-page/schedule-page').then((m) => m.SchedulePage),
          },
        ],
      },
    ],
  },
];

export default routes;

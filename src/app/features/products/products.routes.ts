import { ActivatedRouteSnapshot, Routes } from '@angular/router';
import { UpQueryParams } from '@core/back-action';
import { productPageResolver } from './product-page.resolver';
import { ProductState } from './product-state.service';

const DETAILS_PATH = 'details';

const needsFreshProduct = (from: ActivatedRouteSnapshot, to: ActivatedRouteSnapshot) =>
  to.firstChild?.routeConfig?.path === DETAILS_PATH ||
  from.queryParams['id'] !== to.queryParams['id'];

const keepProduct: UpQueryParams = ({ id }) => ({ id });

const routes: Routes = [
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
        title: 'pages.details',
        loadComponent: () =>
          import('./details/details-page/details-page').then((m) => m.DetailsPage),
      },
      {
        path: 'plan-steps',
        title: 'pages.plan',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./plan-steps/plan-steps-page/plan-steps-page').then((m) => m.PlanStepsPage),
          },
          {
            path: 'editor',
            title: 'pages.editor',
            data: { upQueryParams: keepProduct },
            loadComponent: () =>
              import('./plan-steps/plan-step-page/plan-step-page').then((m) => m.PlanStepPage),
          },
        ],
      },
      {
        path: 'schedule',
        title: 'pages.schedule',
        loadComponent: () =>
          import('./schedules/schedule-page/schedule-page').then((m) => m.SchedulePage),
      },
    ],
  },
];

export default routes;

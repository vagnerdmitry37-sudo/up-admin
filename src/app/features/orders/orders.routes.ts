import { Routes } from '@angular/router';
import { UpQueryParams } from '@core/back-action';

const backToOrderTabs: UpQueryParams = ({ orders }) => ({ ids: orders });

const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./orders-page/orders-page').then((m) => m.OrdersPage),
  },
  {
    path: 'editor',
    title: 'Editor',
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./orders-edit-page/orders-edit-page').then((m) => m.OrdersEditPage),
      },
      {
        path: 'items',
        title: 'Order items',
        data: { entity: 'item', upQueryParams: backToOrderTabs },
        loadComponent: () =>
          import('./items/order-items-edit-page/order-items-edit-page').then(
            (m) => m.OrderItemsEditPage,
          ),
      },
    ],
  },
];

export default routes;

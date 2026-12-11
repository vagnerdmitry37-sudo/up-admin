import { Routes } from '@angular/router';
import { UpQueryParams } from '@core/back-action';

const backToOrder: UpQueryParams = ({ order }) => ({ id: order });

const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./orders-page/orders-page').then((m) => m.OrdersPage),
  },
  {
    path: 'editor',
    title: 'pages.editor',
    children: [
      {
        path: '',
        loadComponent: () => import('./order/order-page/order-page').then((m) => m.OrderPage),
      },
      {
        path: 'items',
        title: 'pages.orderItems',
        data: { upQueryParams: backToOrder },
        loadComponent: () =>
          import('./order/items/order-item-page/order-item-page').then((m) => m.OrderItemPage),
      },
    ],
  },
];

export default routes;

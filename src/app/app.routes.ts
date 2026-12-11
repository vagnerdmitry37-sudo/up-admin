import { Routes } from '@angular/router';
import { OpenngIcons } from '@openng/optimus-ui/api';
import { authGuard } from '@features/auth/auth.guard';
import { guestGuard } from '@features/auth/guest.guard';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Log in',
    canMatch: [guestGuard],
    loadComponent: () => import('@features/auth/login-page/login-page').then((m) => m.LoginPage),
  },
  {
    path: 'accept-invitation',
    title: 'Choose a password',
    loadComponent: () =>
      import('@features/auth/accept-invitation-page/accept-invitation-page').then(
        (m) => m.AcceptInvitationPage,
      ),
  },
  {
    path: '',
    canMatch: [authGuard],
    loadComponent: () => import('@layout/shell').then((m) => m.Shell),
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'products',
      },
      {
        path: 'orders',
        title: 'Orders',
        data: { icon: OpenngIcons.RECEIPT, menu: true },
        loadChildren: () => import('@features/orders/orders.routes'),
      },
      {
        path: 'customers',
        title: 'Customers',
        data: { icon: OpenngIcons.USERS, menu: true },
        loadChildren: () => import('@features/customers/customers.routes'),
      },
      {
        path: 'products',
        title: 'Products',
        data: { icon: OpenngIcons.BOX, menu: true },
        loadChildren: () => import('@features/products/products.routes'),
      },
      {
        path: 'meeting-points',
        title: 'Meeting points',
        data: { icon: OpenngIcons.MAP_MARKER, menu: true },
        loadChildren: () => import('@features/meeting-points/meeting-points.routes'),
      },
      {
        path: 'vehicles',
        title: 'Vehicles',
        data: { icon: OpenngIcons.CAR, menu: true },
        loadChildren: () => import('@features/vehicles/vehicles.routes'),
      },
      {
        path: 'currencies',
        title: 'Currencies',
        data: { icon: OpenngIcons.MONEY_BILL, menu: true },
        loadChildren: () => import('@features/currencies/currencies.routes'),
      },
      {
        path: 'content-languages',
        title: 'Content languages',
        data: { icon: OpenngIcons.LANGUAGE, menu: true },
        loadChildren: () => import('@features/content-languages/content-languages.routes'),
      },
      {
        path: 'users',
        title: 'Users',
        data: { icon: OpenngIcons.ID_CARD, menu: true },
        loadChildren: () => import('@features/users/users.routes'),
      },
      {
        path: 'settings',
        title: 'Settings',
        data: { icon: OpenngIcons.COG, menu: true },
        loadComponent: () =>
          import('@features/settings/settings-page/settings-page').then((m) => m.SettingsPage),
      },
      {
        path: '**',
        title: 'Page not found',
        data: { icon: OpenngIcons.QUESTION_CIRCLE },
        loadComponent: () =>
          import('@features/not-found/not-found-page').then((m) => m.NotFoundPage),
      },
    ],
  },
];

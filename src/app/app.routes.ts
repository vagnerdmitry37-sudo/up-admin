import { Routes } from '@angular/router';
import { OpenngIcons } from '@openng/optimus-ui/api';
import { authGuard } from '@features/auth/auth.guard';
import { guestGuard } from '@features/auth/guest.guard';

export const routes: Routes = [
  {
    path: 'login',
    title: 'pages.logIn',
    canMatch: [guestGuard],
    loadComponent: () => import('@features/auth/login-page/login-page').then((m) => m.LoginPage),
  },
  {
    path: 'set-password',
    title: 'pages.choosePassword',
    loadComponent: () =>
      import('@features/auth/set-password-page/set-password-page').then((m) => m.SetPasswordPage),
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
        title: 'pages.orders',
        data: { icon: OpenngIcons.RECEIPT, menu: true },
        loadChildren: () => import('@features/orders/orders.routes'),
      },
      {
        path: 'customers',
        title: 'pages.customers',
        data: { icon: OpenngIcons.USERS, menu: true },
        loadChildren: () => import('@features/customers/customers.routes'),
      },
      {
        path: 'products',
        title: 'pages.products',
        data: { icon: OpenngIcons.BOX, menu: true },
        loadChildren: () => import('@features/products/products.routes'),
      },
      {
        path: 'meeting-points',
        title: 'pages.meetingPoints',
        data: { icon: OpenngIcons.MAP_MARKER, menu: true },
        loadChildren: () => import('@features/meeting-points/meeting-points.routes'),
      },
      {
        path: 'vehicles',
        title: 'pages.vehicles',
        data: { icon: OpenngIcons.CAR, menu: true },
        loadChildren: () => import('@features/vehicles/vehicles.routes'),
      },
      {
        path: 'currencies',
        title: 'pages.currencies',
        data: { icon: OpenngIcons.MONEY_BILL, menu: true },
        loadChildren: () => import('@features/currencies/currencies.routes'),
      },
      {
        path: 'content-languages',
        title: 'pages.contentLanguages',
        data: { icon: OpenngIcons.LANGUAGE, menu: true },
        loadChildren: () => import('@features/content-languages/content-languages.routes'),
      },
      {
        path: 'users',
        title: 'pages.users',
        data: { icon: OpenngIcons.ID_CARD, menu: true },
        loadChildren: () => import('@features/users/users.routes'),
      },
      {
        path: 'profile',
        title: 'pages.profile',
        data: { icon: OpenngIcons.USER, menu: true },
        loadComponent: () =>
          import('@features/profile/profile-page/profile-page').then((m) => m.ProfilePage),
      },
      {
        path: '**',
        title: 'pages.notFound',
        data: { icon: OpenngIcons.QUESTION_CIRCLE },
        loadComponent: () =>
          import('@features/not-found/not-found-page').then((m) => m.NotFoundPage),
      },
    ],
  },
];

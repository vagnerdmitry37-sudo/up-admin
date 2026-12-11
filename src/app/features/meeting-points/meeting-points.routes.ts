import { Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./meeting-points-page/meeting-points-page').then((m) => m.MeetingPointsPage),
  },
  {
    path: 'editor',
    title: 'pages.editor',
    loadComponent: () =>
      import('./meeting-point/meeting-point-page/meeting-point-page').then(
        (m) => m.MeetingPointPage,
      ),
  },
];

export default routes;

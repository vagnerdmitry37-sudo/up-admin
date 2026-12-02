import { Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./meeting-points-page/meeting-points-page').then((m) => m.MeetingPointsPage),
  },
  {
    path: 'editor',
    title: 'Editor',
    loadComponent: () =>
      import('./meeting-points-edit-page/meeting-points-edit-page').then(
        (m) => m.MeetingPointsEditPage,
      ),
  },
];

export default routes;

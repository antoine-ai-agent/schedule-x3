import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'calendar',
    pathMatch: 'full'
  },
  {
    path: 'calendar',
    loadComponent: () => import('./pages/calendar-page/calendar-page.component')
      .then(m => m.CalendarPageComponent)
  }
];

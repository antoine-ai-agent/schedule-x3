import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard-page/dashboard-page.component')
      .then(m => m.DashboardPageComponent)
  },
  {
    path: 'calendar',
    loadComponent: () => import('./pages/calendar-page/calendar-page.component')
      .then(m => m.CalendarPageComponent)
  },
  {
    path: 'bookings',
    loadComponent: () => import('./pages/bookings-page/bookings-page.component')
      .then(m => m.BookingsPageComponent)
  },
  {
    path: 'resources',
    loadComponent: () => import('./pages/resources-page/resources-page.component')
      .then(m => m.ResourcesPageComponent)
  },
  {
    path: 'reports',
    loadComponent: () => import('./pages/reports-page/reports-page.component')
      .then(m => m.ReportsPageComponent)
  },
  {
    path: 'settings',
    loadComponent: () => import('./pages/settings-page/settings-page.component')
      .then(m => m.SettingsPageComponent)
  },
  {
    path: 'team',
    loadComponent: () => import('./pages/team-page/team-page.component')
      .then(m => m.TeamPageComponent)
  }
];

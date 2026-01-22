import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login').then(m => m.Login),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./shared/layout/app-shell/app-shell')
        .then(m => m.AppShell),
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard-page/dashboard-page')
            .then(m => m.DashboardPage),
      },
      {
        path: 'expenses',
        loadComponent: () =>
          import('./features/expenses/expenses-list-page/expenses-list-page')
            .then(m => m.ExpensesListPage),
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('./features/categories/categories-page/categories-page')
            .then(m => m.CategoriesPage),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/profile/profile-page/profile-page')
            .then(m => m.ProfilePage),
      },
      {
        path: 'recurring',
        loadComponent: () =>
          import('./features/recurring/recurring-page/recurring-page')
            .then(m => m.RecurringPage),
      },
      {
        path: 'export',
        loadComponent: () =>
          import('./features/export/export-page/export-page')
            .then(m => m.ExportPage),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];

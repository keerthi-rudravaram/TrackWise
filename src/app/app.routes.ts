import { Routes } from '@angular/router';

export const routes: Routes = [
    {path: 'chat', loadComponent: () => import('./chat/chat').then(m => m.Chat)},
     {
    path: '',
    loadComponent: () =>
      import('./components/home/home').then(m => m.Home)
  },
  {
    path: 'add-expense',
    loadComponent: () =>
      import('./components/add-expense/add-expense').then(m => m.AddExpense)
  },
  {
    path: 'expenses',
    loadComponent: () =>
      import('./components/expenses/expenses').then(m => m.Expenses)
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./components/dashboard/dashboard').then(m => m.Dashboard)
  },
  { path: '**', redirectTo: '' }
];



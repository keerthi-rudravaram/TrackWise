import { Injectable } from '@angular/core';
import { ExpenseService } from './expense';
import { CategoryService } from './category';
import { computed } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  todayTotal = computed(() => {
    const today = new Date().toISOString().slice(0, 10);
    return this.expenses.expenses().filter(e => e.date === today)
      .reduce((sum, e) => sum + e.amount, 0);
  });

  weekTotal = computed(() => {
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - 6); // last 7 days
    const from = start.toISOString().slice(0, 10);
    const to = now.toISOString().slice(0, 10);
    return this.expenses.expenses()
      .filter(e => e.date >= from && e.date <= to)
      .reduce((sum, e) => sum + e.amount, 0);
  });

  monthTotal = computed(() => {
    const now = new Date();
    const prefix = now.toISOString().slice(0, 7); // yyyy-MM
    return this.expenses.expenses()
      .filter(e => e.date.startsWith(prefix))
      .reduce((sum, e) => sum + e.amount, 0);
  });

  // category-wise totals for current month
  categoryTotals = computed(() => {
    const now = new Date();
    const prefix = now.toISOString().slice(0, 7);
    const totals: Record<string, number> = {};
    for (const e of this.expenses.expenses()) {
      if (!e.date.startsWith(prefix)) continue;
      totals[e.categoryId] = (totals[e.categoryId] || 0) + e.amount;
    }
    return totals;
  });

  topCategories = computed(() => {
    const totals = this.categoryTotals();
    const categories = this.categories.categories();
    return Object.entries(totals)
      .map(([catId, value]) => ({
        category: categories.find(c => c.id === catId)?.name ?? 'Unknown',
        value,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 3);
  });

  constructor(
    private expenses: ExpenseService,
    private categories: CategoryService,
  ) {}
}

import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../../core/services/dashboard';
import { CategoryService } from '../../../core/services/category';
import { ExpenseService } from '../../../core/services/expense';
import { Card } from '../../../shared/ui/card/card';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';

@Component({
  standalone: true,
  imports: [CommonModule, Card, BaseChartDirective],
  templateUrl: './dashboard-page.html',
})
export class DashboardPage {
  private dashboard = inject(DashboardService);
  private categories = inject(CategoryService);
  private expenses = inject(ExpenseService);

  todayTotal = this.dashboard.todayTotal;
  weekTotal = this.dashboard.weekTotal;
  monthTotal = this.dashboard.monthTotal;
  topCategories = this.dashboard.topCategories;

  // Pie chart for category-wise spending (current month)
  pieData = computed<ChartConfiguration<'pie'>['data']>(() => {
    const totals = this.dashboard.categoryTotals();
    const cats = this.categories.categories();
    const labels: string[] = [];
    const data: number[] = [];
    for (const [catId, value] of Object.entries(totals)) {
      labels.push(cats.find(c => c.id === catId)?.name ?? 'Unknown');
      data.push(value);
    }
    return {
      labels,
      datasets: [{ data }],
    };
  });

  // Bar chart for last 7 days spending
  barData = computed<ChartConfiguration<'bar'>['data']>(() => {
    const now = new Date();
    const labels: string[] = [];
    const map: Record<string, number> = {};

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      labels.push(key);
      map[key] = 0;
    }

    for (const e of this.expenses.expenses()) {
      if (map[e.date] !== undefined) {
        map[e.date] += e.amount;
      }
    }

    const data = labels.map(l => map[l]);

    return {
      labels,
      datasets: [{ data, label: 'Daily Spending' }],
    };
  });

  pieOptions: ChartConfiguration<'pie'>['options'] = {
    responsive: true,
    plugins: { legend: { position: 'bottom' } },
  };

  barOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: { x: {}, y: { beginAtZero: true } },
  };
}

// dashboard.component.ts
import {
  Component,
  OnInit,
  AfterViewInit,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import Chart from 'chart.js/auto';

export interface Expense {
  name: string;
  category: string;
  amount: number;
  date: string;
  notes?: string;
}

export interface ExpenseAnalysisCategory {
  category: string;
  total: number;
  percentage: number;
}

export interface ExpenseAnalysisMonthly {
  month: string; // "YYYY-MM"
  total: number;
}

export interface ExpenseAnalysis {
  totalSpent: number;
  averagePerDay: number;
  byCategory: ExpenseAnalysisCategory[];
  byMonth: ExpenseAnalysisMonthly[];
  biggestCategory: string;
  summary: string;
  savingsTips: string[];
}

@Component({
  standalone: true,
  selector: 'app-dashboard',
  imports: [CommonModule],
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnInit, AfterViewInit {
  @ViewChild('categoryChartCanvas') categoryChartCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('monthlyChartCanvas') monthlyChartCanvas!: ElementRef<HTMLCanvasElement>;

  expenses: Expense[] = [];
  analysis: ExpenseAnalysis | null = null;

  loading = false;
  error: string | null = null;

  private categoryChart?: Chart;
  private monthlyChart?: Chart;

  ngOnInit(): void {
    this.loadExpensesFromLocalStorage();

    if (this.expenses.length > 0) {
      this.analysis = this.buildLocalAnalysis();
    }
  }

  ngAfterViewInit(): void {
    if (this.analysis) {
      this.buildCharts();
    }
  }

  private loadExpensesFromLocalStorage(): void {
    const stored = localStorage.getItem('expenses');
    const list = stored ? JSON.parse(stored) : [];

    this.expenses = (list as any[]).map((e) => ({
      name: e.name ?? '',
      category: e.category ?? 'other',
      amount: Number(e.amount) || 0,
      date: e.date ?? '',
      notes: e.notes,
    }));
  }

  // ---------- LOCAL ANALYSIS (no AI) ----------
  private buildLocalAnalysis(): ExpenseAnalysis {
    if (this.expenses.length === 0) {
      return {
        totalSpent: 0,
        averagePerDay: 0,
        byCategory: [],
        byMonth: [],
        biggestCategory: 'N/A',
        summary: 'No expenses recorded yet.',
        savingsTips: [],
      };
    }

    const totalSpent = this.expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

    // Distinct dates for average per day
    const dateSet = new Set(
      this.expenses
        .map((e) => e.date)
        .filter((d) => !!d)
    );
    const averagePerDay = dateSet.size > 0 ? totalSpent / dateSet.size : 0;

    // By category
    const categoryMap = new Map<string, number>();
    for (const e of this.expenses) {
      const cat = (e.category || 'other').toLowerCase();
      categoryMap.set(cat, (categoryMap.get(cat) || 0) + (Number(e.amount) || 0));
    }

    const byCategory: ExpenseAnalysisCategory[] = [];
    for (const [category, total] of categoryMap.entries()) {
      byCategory.push({
        category,
        total,
        percentage: totalSpent > 0 ? (total / totalSpent) * 100 : 0,
      });
    }
    byCategory.sort((a, b) => b.total - a.total);

    const biggestCategory = byCategory.length > 0 ? byCategory[0].category : 'N/A';

    // By month (YYYY-MM)
    const monthMap = new Map<string, number>();
    for (const e of this.expenses) {
      if (!e.date) continue;
      const monthKey = e.date.slice(0, 7); // "YYYY-MM"
      monthMap.set(monthKey, (monthMap.get(monthKey) || 0) + (Number(e.amount) || 0));
    }

    const byMonth: ExpenseAnalysisMonthly[] = [];
    for (const [month, total] of monthMap.entries()) {
      byMonth.push({ month, total });
    }
    byMonth.sort((a, b) => a.month.localeCompare(b.month));

    // Simple local summary & tips (no AI yet)
    const summary = `You have spent a total of ₹${totalSpent.toFixed(
      0
    )} across ${this.expenses.length} expenses. Your highest spending category is "${biggestCategory}".`;

    const tips: string[] = [];

    if (biggestCategory !== 'N/A') {
      tips.push(
        `Try setting a monthly cap for your ${biggestCategory} spending and track it weekly.`
      );
    }
    if (averagePerDay > 0) {
      tips.push(
        `Your average daily spend is about ₹${averagePerDay.toFixed(
          0
        )}. Consider picking 1–2 no-spend days per week.`
      );
    }
    tips.push(
      'Review recurring expenses (subscriptions, bills) and cancel anything you rarely use.'
    );
    tips.push(
      'At the end of each month, move a fixed percentage of your income to savings before spending.'
    );

    return {
      totalSpent,
      averagePerDay,
      byCategory,
      byMonth,
      biggestCategory,
      summary,
      savingsTips: tips,
    };
  }

  // ---------- CHARTS ----------
  private buildCharts(): void {
    if (!this.analysis) return;

    if (this.categoryChart) {
      this.categoryChart.destroy();
    }
    if (this.monthlyChart) {
      this.monthlyChart.destroy();
    }

    // Category chart
    if (this.categoryChartCanvas && this.analysis.byCategory.length > 0) {
      const ctx = this.categoryChartCanvas.nativeElement.getContext('2d');
      if (ctx) {
        this.categoryChart = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: this.analysis.byCategory.map((c) => c.category),
            datasets: [
              {
                label: 'Spending by Category',
                data: this.analysis.byCategory.map((c) => c.total),
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                display: false,
              },
            },
          },
        });
      }
    }

    // Monthly chart
    if (this.monthlyChartCanvas && this.analysis.byMonth.length > 0) {
      const ctx = this.monthlyChartCanvas.nativeElement.getContext('2d');
      if (ctx) {
        this.monthlyChart = new Chart(ctx, {
          type: 'line',
          data: {
            labels: this.analysis.byMonth.map((m) => m.month),
            datasets: [
              {
                label: 'Monthly Spending',
                data: this.analysis.byMonth.map((m) => m.total),
                tension: 0.3,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                display: false,
              },
            },
          },
        });
      }
    }
  }

  get hasData(): boolean {
    return this.expenses.length > 0;
  }
}

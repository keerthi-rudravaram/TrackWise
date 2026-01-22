import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExpenseService } from '../../../core/services/expense';
import { CategoryService } from '../../../core/services/category';
import { Card } from '../../../shared/ui/card/card';
import { Button } from '../../../shared/ui/button/button';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';

@Component({
  standalone: true,
  imports: [CommonModule, Card, Button, ReactiveFormsModule],
  templateUrl: './expenses-list-page.html',
})
export class ExpensesListPageComponent {
  private expenses = inject(ExpenseService);
  private categories = inject(CategoryService);
  private fb = inject(FormBuilder);

  form = this.fb.group({
    search: [''],
    categoryId: [''],
    paymentMethod: [''],
    dateFrom: [''],
    dateTo: [''],
  });

  pagedExpenses = this.expenses.pagedExpenses;
  totalPages = this.expenses.totalPages;
  page = this.expenses.page;
  catMap = computed(() => {
    const map: Record<string, string> = {};
    for (const c of this.categories.categories()) {
      map[c.id] = c.name;
    }
    return map;
  });

  ngOnInit() {
    this.form.valueChanges.subscribe(val => {
      this.expenses.setFilter(val);
    });
  }

  changePage(delta: number) {
    const newPage = this.page() + delta;
    if (newPage >= 1 && newPage <= this.totalPages()) {
      this.expenses.setPage(newPage);
    }
  }

  delete(id: string) {
    this.expenses.delete(id);
  }
}

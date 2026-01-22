import { Injectable, computed, signal } from '@angular/core';
import { Expense } from '../models/expense.model';
import { LocalStorage } from './local-storage';

const EXP_KEY = 'et_expenses';

export interface ExpenseFilter {
  search?: string;
  categoryId?: string;
  paymentMethod?: string;
  dateFrom?: string;
  dateTo?: string;
}

@Injectable({ providedIn: 'root' })
export class ExpenseService {
  private _expenses = signal<Expense[]>([]);
  private _filter = signal<ExpenseFilter>({});
  private _page = signal<number>(1);
  private _pageSize = signal<number>(10);

  expenses = computed(() => this._expenses());
  filter = computed(() => this._filter());
  page = computed(() => this._page());
  pageSize = computed(() => this._pageSize());

  filteredExpenses = computed(() => {
    const f = this._filter();
    let arr = [...this._expenses()];

    if (f.search) {
      const s = f.search.toLowerCase();
      arr = arr.filter(e => e.note?.toLowerCase().includes(s));
    }

    if (f.categoryId) {
      arr = arr.filter(e => e.categoryId === f.categoryId);
    }

    if (f.paymentMethod) {
      arr = arr.filter(e => e.paymentMethod === f.paymentMethod);
    }

    if (f.dateFrom) {
      arr = arr.filter(e => e.date >= f.dateFrom!);
    }
    if (f.dateTo) {
      arr = arr.filter(e => e.date <= f.dateTo!);
    }

    return arr.sort((a, b) => (a.date < b.date ? 1 : -1));
  });

  pagedExpenses = computed(() => {
    const page = this._page();
    const size = this._pageSize();
    const list = this.filteredExpenses();
    const start = (page - 1) * size;
    return list.slice(start, start + size);
  });

  totalPages = computed(() => {
    const size = this._pageSize();
    return Math.max(1, Math.ceil(this.filteredExpenses().length / size));
  });

  constructor(private ls: LocalStorage) {
    const stored = this.ls.get<Expense[]>(EXP_KEY, []);
    this._expenses.set(stored);
  }

  private persist() {
    this.ls.set(EXP_KEY, this._expenses());
  }

  setFilter(filter: ExpenseFilter) {
    this._filter.set(filter);
    this._page.set(1);
  }

  setPage(page: number) {
    this._page.set(page);
  }

  add(expense: Omit<Expense, 'id'>) {
    const newExp: Expense = { ...expense, id: crypto.randomUUID() };
    this._expenses.update(list => [...list, newExp]);
    this.persist();
  }

  update(id: string, patch: Partial<Expense>) {
    this._expenses.update(list =>
      list.map(e => (e.id === id ? { ...e, ...patch } : e)),
    );
    this.persist();
  }

  delete(id: string) {
    this._expenses.update(list => list.filter(e => e.id !== id));
    this.persist();
  }

  setAll(expenses: Expense[]) {
    this._expenses.set(expenses);
    this.persist();
  }
}



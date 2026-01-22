import { Injectable, computed, signal } from '@angular/core';
import { LocalStorage } from './local-storage';
import { RecurringExpense } from '../models/recurring-expense.model';
import { ExpenseService } from './expense';

const RECURRING_KEY = 'et_recurring';

@Injectable({ providedIn: 'root' })
export class RecurringExpenseService {
  private _items = signal<RecurringExpense[]>([]);
  items = computed(() => this._items());

  constructor(
    private ls: LocalStorage,
    private expenses: ExpenseService,
  ) {
    const stored = this.ls.get<RecurringExpense[]>(RECURRING_KEY, []);
    this._items.set(stored);
  }

  private persist() {
    this.ls.set(RECURRING_KEY, this._items());
  }

  add(item: RecurringExpense) {
    this._items.update(list => [...list, item]);
    this.persist();
  }

  update(id: string, patch: Partial<RecurringExpense>) {
    this._items.update(list =>
      list.map(i => (i.id === id ? { ...i, ...patch } : i)),
    );
    this.persist();
  }

  delete(id: string) {
    this._items.update(list => list.filter(i => i.id !== id));
    this.persist();
  }

  generateForMonth(year: number, month: number) {
    const monthStr = `${year}-${String(month).padStart(2, '0')}`;
    const startOfMonth = new Date(`${monthStr}-01`);

    for (const r of this._items()) {
      if (!r.isActive) continue;

      if (r.frequency === 'Monthly' && r.dayOfMonth) {
        const date = `${monthStr}-${String(r.dayOfMonth).padStart(2, '0')}`;
        this.expenses.add({
          ...r.templateExpense,
          date,
          isGeneratedFromRecurring: true,
          recurringId: r.id,
        });
      }

      if (r.frequency === 'Weekly' && r.dayOfWeek !== undefined) {
        const d = new Date(startOfMonth);
        const diff = (r.dayOfWeek - d.getDay() + 7) % 7;
        d.setDate(d.getDate() + diff);
        while (d.getMonth() === month - 1) {
          const dateIso = d.toISOString().slice(0, 10);
          this.expenses.add({
            ...r.templateExpense,
            date: dateIso,
            isGeneratedFromRecurring: true,
            recurringId: r.id,
          });
          d.setDate(d.getDate() + 7);
        }
      }
    }
  }
}

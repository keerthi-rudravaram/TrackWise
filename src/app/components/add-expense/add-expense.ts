import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

export interface Expense {
  name: string;
  category: string;
  amount: number | null;
  date: string;
  notes?: string;
}

@Component({
  imports: [FormsModule],
  selector: 'app-add-expense',
  templateUrl: './add-expense.html',
})
export class AddExpense {

  constructor(private router: Router) {}

  @Output() expenseAdded = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  expense: Expense = {
    name: '',
    category: '',
    amount: null,
    date: ''
  };

  categories: string[] = [
    'Food', 'Transport', 'Shopping', 'Bills',
    'Health', 'Entertainment', 'Other'
  ];

  saveToLocalStorage() {
    const stored = localStorage.getItem('expenses');
    const list = stored ? JSON.parse(stored) : [];
    list.push(this.expense);
    localStorage.setItem('expenses', JSON.stringify(list));
  }

  onSubmit(form: any) {
    if (form.invalid) return;
    this.saveToLocalStorage();
    this.expenseAdded.emit();
    this.router.navigateByUrl('/expenses');
  }

  onCancel() {
    this.cancelled.emit();
    this.router.navigateByUrl('/home');
  }

   onAiAddExpense() {
    // Navigate to your chat route
    this.router.navigate(['/chat']);
  }


}

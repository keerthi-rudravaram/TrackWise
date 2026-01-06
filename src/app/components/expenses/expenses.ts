import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import type { Expense } from '../add-expense/add-expense';
import { HostListener } from '@angular/core';


@Component({
  standalone: true,
  selector: 'app-expenses',
  imports: [CommonModule, RouterModule],
  templateUrl: './expenses.html',
  styleUrls: ['./expenses.css']
})
export class Expenses implements OnInit {
  expenses: Expense[] = [];
  total = 0;

  // emojis + tailwind pill classes for a quick nice icon look
  private categoryMeta: Record<
    string,
    { icon: string; label: string; pillClass: string }
  > = {
    Food: {
      icon: '🍔',
      label: 'Food',
      pillClass: 'bg-emerald-500/15 text-emerald-200'
    },
    Transport: {
      icon: '🚌',
      label: 'Transport',
      pillClass: 'bg-sky-500/15 text-sky-200'
    },
    Shopping: {
      icon: '🛍️',
      label: 'Shopping',
      pillClass: 'bg-pink-500/15 text-pink-200'
    },
    Bills: {
      icon: '💡',
      label: 'Bills',
      pillClass: 'bg-amber-500/15 text-amber-200'
    },
    Health: {
      icon: '💊',
      label: 'Health',
      pillClass: 'bg-red-500/15 text-red-200'
    },
    Entertainment: {
      icon: '🎬',
      label: 'Fun',
      pillClass: 'bg-purple-500/15 text-purple-200'
    },
    Other: {
      icon: '📌',
      label: 'Other',
      pillClass: 'bg-slate-500/15 text-slate-200'
    }
  };

  ngOnInit(): void {
    const stored = localStorage.getItem('expenses');
    const list: Expense[] = stored ? JSON.parse(stored) : [];

    // sort by date (latest first)
    this.expenses = list.sort((a, b) => {
      const da = a.date ? new Date(a.date).getTime() : 0;
      const db = b.date ? new Date(b.date).getTime() : 0;
      return db - da;
    });

    this.total = this.expenses.reduce(
      (sum, e) => sum + (Number(e.amount) || 0),
      0
    );
  }

  getIcon(category: string) {
    return (this.categoryMeta[category] || this.categoryMeta['Other']).icon;
  }

  getLabel(category: string) {
    return (this.categoryMeta[category] || this.categoryMeta['Other']).label;
  }

  getPillClass(category: string) {
    return (this.categoryMeta[category] || this.categoryMeta['Other'])
      .pillClass;
  }

  selectedExpense: any | null = null;
isModalOpen = false;

openExpense(expense: any) {
  this.selectedExpense = expense;
  this.isModalOpen = true;
}

closeModal() {
  this.isModalOpen = false;
  this.selectedExpense = null;
}

deleteExpense(expense: any) {
  if (!expense) return;
  // remove by strict identity
  this.expenses = this.expenses.filter((e) => e !== expense);
  localStorage.setItem('expenses', JSON.stringify(this.expenses));
  this.total = this.expenses.reduce(
    (sum, e) => sum + (Number(e.amount) || 0),
    0
  );
  this.closeModal();
}

// Optional: close on Escape
@HostListener('document:keydown.escape')
onEscape() {
  if (this.isModalOpen) this.closeModal();
}

}

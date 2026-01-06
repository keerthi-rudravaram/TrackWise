import { Component } from '@angular/core';
import { AddExpense } from '../add-expense/add-expense';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [AddExpense, RouterModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {

   showAddExpense = false;

  onAddExpenseClick() {
    this.showAddExpense = true;
  }

  onExpenseAdded() {
    this.showAddExpense = false;
  }

  onCancelled() {
    this.showAddExpense = false;
  }

}

import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Groq, ExpenseClassification } from '../services/groq';

@Component({
  selector: 'app-chat',
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.html',
  styleUrl: './chat.css',
})
export class Chat {
  private groq = inject(Groq);

  sentence = '';
  result: ExpenseClassification | null = null;
  error: string | null = null;

  process() {
    this.error = null;
    this.result = null;

    this.groq.classifyExpense(this.sentence).subscribe({
      next: (res) => {
        // Capitalise first letter of category and name
        this.result = {
          ...res,
          category: this.capitalize(res.category),
          name: this.capitalize(res.name),
        };
      },
      error: () => {
        this.error = 'Failed to classify the expense.';
      },
    });
  }


  save() {
    if (!this.result) return;

    // Get existing expenses from localStorage
    const existing: ExpenseClassification[] = JSON.parse(
      localStorage.getItem('expenses') || '[]'
    );

    // Push the current result
    existing.push(this.result);

    // Save back to localStorage
    localStorage.setItem('expenses', JSON.stringify(existing));

    alert('Expense saved successfully!');

    // Clear UI
    this.error = null;
    this.sentence = '';
    this.result = null;
  }

  private capitalize(text: string | null | undefined): string {
    if (!text) return '';
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  clear() {
    this.sentence = '';
    this.result = null;
    this.error = '';
  }
}

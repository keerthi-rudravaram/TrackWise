import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  selector: 'ui-button',
  imports: [CommonModule],
  template: `
    <button
      [type]="type"
      [ngClass]="variantClass"
      class="inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-medium
             focus:outline-none focus:ring-2 focus:ring-offset-2 transition">
      <ng-content></ng-content>
    </button>
  `,
})
export class Button {
  @Input() type: 'button' | 'submit' = 'button';
  @Input() variant: 'primary' | 'secondary' = 'primary';

  get variantClass() {
    return this.variant === 'primary'
      ? 'bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500'
      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 focus:ring-slate-400';
  }
}

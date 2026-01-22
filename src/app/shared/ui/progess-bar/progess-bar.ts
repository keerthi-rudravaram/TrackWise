import { Component, Input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  selector: 'ui-progress-bar',
  imports: [CommonModule],
  template: `
    <div class="flex items-center gap-3">
      <div class="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
        <div
          class="h-full rounded-full transition-all"
          [ngClass]="barClass"
          [style.width.%]="value"
        ></div>
      </div>
      <span class="text-xs font-medium text-slate-600 min-w-[3rem] text-right">
        {{ value | number:'1.0-0' }}%
      </span>
    </div>
  `,
})
export class ProgressBar {
  @Input() value = 0;

  barClass = computed(() => {
    const v = this.value;
    if (v >= 100) return 'bg-red-500';
    if (v >= 80) return 'bg-amber-500';
    return 'bg-emerald-500';
  });
}

import { Component } from '@angular/core';

@Component({
  standalone: true,
  selector: 'ui-card',
  template: `<div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 md:p-5">
               <ng-content></ng-content>
             </div>`,
})
export class Card {}

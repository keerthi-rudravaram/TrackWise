import { TestBed } from '@angular/core/testing';

import { RecurringExpense } from './recurring-expense';

describe('RecurringExpense', () => {
  let service: RecurringExpense;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RecurringExpense);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

import { Expense } from "./expense.model";

;

export type RecurringFrequency = 'Weekly' | 'Monthly';

export interface RecurringExpense {
  id: string;
  templateExpense: Omit<Expense, 'id' | 'date'>;
  frequency: RecurringFrequency;
  dayOfMonth?: number;  // for Monthly
  dayOfWeek?: number;   // 0-6 for Weekly
  isActive: boolean;
}

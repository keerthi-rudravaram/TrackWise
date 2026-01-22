export type PaymentMethod = 'Cash' | 'Card' | 'UPI' | 'Bank Transfer' | string;

export interface Expense {
  id: string;
  amount: number;
  categoryId: string;
  date: string; // ISO string yyyy-MM-dd
  note: string;
  paymentMethod: PaymentMethod;
  tags?: string[];
  isGeneratedFromRecurring?: boolean;
  recurringId?: string;
}

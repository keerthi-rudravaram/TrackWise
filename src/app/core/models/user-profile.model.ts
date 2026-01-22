export interface UserProfile {
  id: string; // 'current'
  name: string;
  preferredCurrency: 'INR' | 'USD' | 'EUR' | string;
  monthlyBudgetLimit: number;
}

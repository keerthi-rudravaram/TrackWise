import { Category } from '../models/category.model';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: 'Food', isSystem: true },
  { id: 'travel', name: 'Travel', isSystem: true },
  { id: 'shopping', name: 'Shopping', isSystem: true },
  { id: 'bills', name: 'Bills', isSystem: true },
  { id: 'entertainment', name: 'Entertainment', isSystem: true },
  { id: 'others', name: 'Others', isSystem: true },
];

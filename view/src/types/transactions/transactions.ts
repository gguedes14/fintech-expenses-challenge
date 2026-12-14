export type TransactionType = 'INCOME' | 'EXPENSE';

export interface Transaction {
  id: string;
  description: string;
  amount: string;
  type: TransactionType;
  date: string;
  createdAt: string;
  updatedAt: string;
  category: { id: string; name: string };
}

export interface TransactionPayload {
  description: string;
  amount: number;
  type: TransactionType;
  date: string;
  categoryId: string;
}

export interface TransactionFilters {
  page: number;
  limit: number;
  type?: TransactionType;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
}

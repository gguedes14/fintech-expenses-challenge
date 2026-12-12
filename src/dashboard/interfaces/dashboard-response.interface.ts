export interface TopExpenseCategory {
  categoryId: string;
  name: string;
  total: string;
}

export interface DashboardResponse {
  balance: string;
  totalIncome: string;
  totalExpense: string;
  topExpenseCategories: TopExpenseCategory[];
}

export interface TopExpenseCategory {
  categoryId: string;
  name: string;
  total: string;
}

export interface DashboardReponse {
  balance: string;
  totalIncome: string;
  totalExpense: string;
  topExpenseCategories: TopExpenseCategory[];
}

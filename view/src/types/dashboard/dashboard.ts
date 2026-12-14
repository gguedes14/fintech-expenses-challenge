export interface TopExpenseCategory {
  categoryId: string;
  name: string;
  total: string;
}

export interface Dashboard {
  balance: string;
  totalIncome: string;
  totalExpense: string;
  topExpenseCategories: TopExpenseCategory[];
}

export interface DashboardPeriod {
  startDate?: string;
  endDate?: string;
}

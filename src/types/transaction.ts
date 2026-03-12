export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  user_id: string;
  account_id: string;
  type: TransactionType;
  amount: number;
  reason: string;
  description: string;
  date: string;
  is_auto_allocated: number;
  parent_transaction_id: string | null;
  created_at: string;
  updated_at: string;
  account_name?: string;
  account_color?: string;
  account_icon?: string;
}

export interface TransactionCreateInput {
  user_id: string;
  account_id: string;
  type: TransactionType;
  amount: number;
  reason: string;
  description?: string;
  date: string;
  is_auto_allocated?: boolean;
  parent_transaction_id?: string;
}

export interface TransactionUpdateInput {
  amount?: number;
  reason?: string;
  description?: string;
  date?: string;
  account_id?: string;
  type?: TransactionType;
}

export interface TransactionFilters {
  accountId?: string;
  accountType?: 'percentage' | 'unrelated';
  startDate?: string;
  endDate?: string;
  type?: TransactionType;
  search?: string;
  page?: number;
  limit?: number;
}

export interface DashboardStats {
  totalBalance: number;
  income30d: number;
  expense30d: number;
  netFlow: number;
  accountBalances: {
    id: string;
    name: string;
    balance: number;
    color: string;
    percentage: number;
  }[];
}
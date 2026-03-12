export type AccountType = 'percentage' | 'unrelated';

export interface Account {
  id: string;
  user_id: string;
  name: string;
  type: AccountType;
  percentage: number;
  balance: number;
  icon: string;
  color: string;
  description: string;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface AccountCreateInput {
  user_id: string;
  name: string;
  type: AccountType;
  percentage?: number;
  icon?: string;
  color?: string;
  description?: string;
}

export interface AccountUpdateInput {
  name?: string;
  percentage?: number;
  icon?: string;
  color?: string;
  description?: string;
}

export interface AccountSummary {
  percentage: Account[];
  unrelated: Account[];
  totalBalance: number;
  totalPercentage: number;
}
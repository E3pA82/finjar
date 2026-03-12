import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import { Account, AccountSummary } from '../types/account';
import { Transaction, TransactionFilters, DashboardStats } from '../types/transaction';
import { useAuth } from './AuthContext';
import { getAccountsSummary } from '../services/accountService';
import {
  getTransactionsWithFilters,
  getDashboardStats,
} from '../services/transactionService';
import { getRecentTransactions } from '../database/repositories/transactionRepository';

interface DataContextType {
  // Accounts
  accounts: Account[];
  percentageAccounts: Account[];
  unrelatedAccounts: Account[];
  accountSummary: AccountSummary | null;
  accountsLoading: boolean;
  refreshAccounts: () => Promise<void>;

  // Transactions
  recentTransactions: Transaction[];
  transactionsLoading: boolean;
  refreshTransactions: () => Promise<void>;
  fetchTransactions: (
    filters: TransactionFilters
  ) => Promise<{ data: Transaction[]; total: number }>;

  // Dashboard
  dashboardStats: DashboardStats | null;
  dashboardLoading: boolean;
  refreshDashboard: () => Promise<void>;

  // Global
  refreshAll: () => Promise<void>;
  isLoading: boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

interface DataProviderProps {
  children: React.ReactNode;
}

export function DataProvider({ children }: DataProviderProps) {
  const { user, isAuthenticated } = useAuth();

  // Accounts
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [percentageAccounts, setPercentageAccounts] = useState<Account[]>([]);
  const [unrelatedAccounts, setUnrelatedAccounts] = useState<Account[]>([]);
  const [accountSummary, setAccountSummary] = useState<AccountSummary | null>(null);
  const [accountsLoading, setAccountsLoading] = useState(false);

  // Transactions
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [transactionsLoading, setTransactionsLoading] = useState(false);

  // Dashboard
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);

  const isLoading = accountsLoading || transactionsLoading || dashboardLoading;

  // Auto-refresh quand user change
  useEffect(() => {
    if (isAuthenticated && user) {
      refreshAll();
    } else {
      // Reset quand déconnecté
      setAccounts([]);
      setPercentageAccounts([]);
      setUnrelatedAccounts([]);
      setAccountSummary(null);
      setRecentTransactions([]);
      setDashboardStats(null);
    }
  }, [user?.id, isAuthenticated]);

  const refreshAccounts = useCallback(async () => {
    if (!user) return;

    try {
      setAccountsLoading(true);
      const summary = await getAccountsSummary(user.id);

      setAccountSummary(summary);
      setPercentageAccounts(summary.percentage);
      setUnrelatedAccounts(summary.unrelated);
      setAccounts([...summary.percentage, ...summary.unrelated]);

      console.log(
        `[DataContext] Accounts refreshed: ${summary.percentage.length}% + ${summary.unrelated.length} free`
      );
    } catch (error) {
      console.error('[DataContext] Failed to refresh accounts:', error);
    } finally {
      setAccountsLoading(false);
    }
  }, [user]);

  const refreshTransactions = useCallback(async () => {
    if (!user) return;

    try {
      setTransactionsLoading(true);

      // Charger les 10 dernières transactions (sans enfants auto-alloués)
      const recent = await getRecentTransactions(user.id, 20);
      const filtered = recent.filter((t) => !t.parent_transaction_id);
      setRecentTransactions(filtered.slice(0, 10));

      console.log(`[DataContext] Recent transactions refreshed: ${filtered.length}`);
    } catch (error) {
      console.error('[DataContext] Failed to refresh transactions:', error);
    } finally {
      setTransactionsLoading(false);
    }
  }, [user]);

  const refreshDashboard = useCallback(async () => {
    if (!user) return;

    try {
      setDashboardLoading(true);
      const stats = await getDashboardStats(user.id);
      setDashboardStats(stats);

      console.log(`[DataContext] Dashboard refreshed: balance=${stats.totalBalance}`);
    } catch (error) {
      console.error('[DataContext] Failed to refresh dashboard:', error);
    } finally {
      setDashboardLoading(false);
    }
  }, [user]);

  const refreshAll = useCallback(async () => {
    if (!user) return;

    console.log('[DataContext] Refreshing all data...');
    await Promise.all([
      refreshAccounts(),
      refreshTransactions(),
      refreshDashboard(),
    ]);
    console.log('[DataContext] All data refreshed');
  }, [refreshAccounts, refreshTransactions, refreshDashboard, user]);

  const fetchTransactions = useCallback(
    async (
      filters: TransactionFilters
    ): Promise<{ data: Transaction[]; total: number }> => {
      if (!user) return { data: [], total: 0 };

      try {
        return await getTransactionsWithFilters(user.id, filters);
      } catch (error) {
        console.error('[DataContext] Failed to fetch transactions:', error);
        return { data: [], total: 0 };
      }
    },
    [user]
  );

  const value: DataContextType = {
    accounts,
    percentageAccounts,
    unrelatedAccounts,
    accountSummary,
    accountsLoading,
    refreshAccounts,

    recentTransactions,
    transactionsLoading,
    refreshTransactions,
    fetchTransactions,

    dashboardStats,
    dashboardLoading,
    refreshDashboard,

    refreshAll,
    isLoading,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataContextType {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}

export default DataContext;
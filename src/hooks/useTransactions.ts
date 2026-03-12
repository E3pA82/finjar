import { useCallback } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { TransactionFilters, TransactionUpdateInput } from '../types/transaction';
import {
  addIncome,
  addExpense,
  editTransaction,
  removeTransaction,
} from '../services/transactionService';

export function useTransactions() {
  const {
    recentTransactions,
    transactionsLoading,
    refreshTransactions,
    refreshAll,
    fetchTransactions,
  } = useData();
  const { user } = useAuth();

  const createIncome = useCallback(
    async (
      amount: number,
      reason: string,
      date: string,
      autoAllocate: boolean,
      accountId?: string,
      description?: string
    ) => {
      if (!user) throw new Error('Non connecté');
      const result = await addIncome(
        user.id, amount, reason, date, autoAllocate, accountId, description
      );
      await refreshAll();
      return result;
    },
    [user, refreshAll]
  );

  const createExpense = useCallback(
    async (
      accountId: string,
      amount: number,
      reason: string,
      date: string,
      description?: string
    ) => {
      if (!user) throw new Error('Non connecté');
      const result = await addExpense(
        user.id, accountId, amount, reason, date, description
      );
      await refreshAll();
      return result;
    },
    [user, refreshAll]
  );

  const edit = useCallback(
    async (transactionId: string, data: TransactionUpdateInput) => {
      await editTransaction(transactionId, data);
      await refreshAll();
    },
    [refreshAll]
  );

  const remove = useCallback(
    async (transactionId: string) => {
      await removeTransaction(transactionId);
      await refreshAll();
    },
    [refreshAll]
  );

  const getFiltered = useCallback(
    async (filters: TransactionFilters) => {
      return fetchTransactions(filters);
    },
    [fetchTransactions]
  );

  return {
    recentTransactions,
    isLoading: transactionsLoading,
    createIncome,
    createExpense,
    edit,
    remove,
    getFiltered,
    refresh: refreshTransactions,
  };
}
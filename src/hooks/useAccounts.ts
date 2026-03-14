import { useCallback } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { AccountUpdateInput } from '../types/account';
import {
  createPercentageAccount,
  createUnrelatedAccount,
  updateAccountDetails,
  updateAccountPercentage,
  deletePercentageAccount,
  deleteUnrelatedAccount,
} from '../services/accountService';

export function useAccounts() {
  const {
    accounts,
    percentageAccounts,
    unrelatedAccounts,
    accountSummary,
    accountsLoading,
    refreshAccounts,
    refreshAll,
  } = useData();
  const { user } = useAuth();

  const createPercentage = useCallback(
    async (
      name: string,
      percentage: number,
      reduceFromAccountId?: string,
      icon?: string,
      color?: string,
      description?: string
    ) => {
      if (!user) throw new Error('Non connecté');
      const account = await createPercentageAccount(
        user.id, name, percentage, reduceFromAccountId, icon, color, description
      );
      await refreshAll();
      return account;
    },
    [user, refreshAll]
  );

  const createUnrelated = useCallback(
    async (name: string, icon?: string, color?: string, description?: string) => {
      if (!user) throw new Error('Non connecté');
      const account = await createUnrelatedAccount(user.id, name, icon, color, description);
      await refreshAll();
      return account;
    },
    [user, refreshAll]
  );

  const updateDetails = useCallback(
    async (accountId: string, data: AccountUpdateInput) => {
      const account = await updateAccountDetails(accountId, data);
      await refreshAccounts();
      return account;
    },
    [refreshAccounts]
  );

  const updatePercentage = useCallback(
    async (accountId: string, newPercentage: number, adjustAccountId: string) => {
      await updateAccountPercentage(accountId, newPercentage, adjustAccountId);
      await refreshAll();
    },
    [refreshAll]
  );

  const deletePercentage = useCallback(
    async (accountId: string, transferToAccountId: string) => {
      await deletePercentageAccount(accountId, transferToAccountId);
      await refreshAll();
    },
    [refreshAll]
  );

  const deleteUnrelated = useCallback(
    async (accountId: string) => {
      await deleteUnrelatedAccount(accountId);
      await refreshAll();
    },
    [refreshAll]
  );

  return {
    accounts,
    percentageAccounts,
    unrelatedAccounts,
    accountSummary,
    isLoading: accountsLoading,
    createPercentage,
    createUnrelated,
    updateDetails,
    updatePercentage,
    deletePercentage,
    deleteUnrelated,
    refresh: refreshAccounts,
    refreshAll,
  };
}
import {
  Transaction,
  TransactionCreateInput,
  TransactionUpdateInput,
  TransactionFilters,
  DashboardStats,
} from '../types/transaction';
import {
  createTransaction,
  createBulkTransactions,
  getTransactionById,
  getTransactionsByUserId,
  getChildTransactions,
  updateTransaction,
  deleteTransaction as deleteTransactionRepo,
  getTotalIncome,
  getTotalExpense,
  getTransactionCount,
} from '../database/repositories/transactionRepository';
import {
  getAccountById,
  getPercentageAccounts,
  getAccountsByUserId,
  updateBalance,
} from '../database/repositories/accountRepository';
import { getDateRangeForPeriod } from '../utils/formatters';

// --- Ajouter un revenu ---

export async function addIncome(
  userId: string,
  amount: number,
  reason: string,
  date: string,
  autoAllocate: boolean,
  accountId?: string,
  description?: string
): Promise<{ parent: Transaction; children: Transaction[] }> {
  if (amount <= 0) {
    throw new Error('Le montant doit être positif');
  }

  if (autoAllocate) {
    return addIncomeAutoAllocated(userId, amount, reason, date, description);
  }

  return addIncomeToAccount(userId, accountId!, amount, reason, date, description);
}

async function addIncomeAutoAllocated(
  userId: string,
  amount: number,
  reason: string,
  date: string,
  description?: string
): Promise<{ parent: Transaction; children: Transaction[] }> {
  const percentageAccounts = await getPercentageAccounts(userId);

  if (percentageAccounts.length === 0) {
    throw new Error('Aucun compte à pourcentage trouvé. Créez des comptes d\'abord.');
  }

  // Créer la transaction parent (on utilise le premier compte comme référence)
  const parent = await createTransaction({
    user_id: userId,
    account_id: percentageAccounts[0].id,
    type: 'income',
    amount,
    reason,
    description,
    date,
    is_auto_allocated: true,
  });

  // Créer les transactions enfants et mettre à jour les soldes
  const childrenData: TransactionCreateInput[] = [];

  let totalAllocated = 0;

  for (let i = 0; i < percentageAccounts.length; i++) {
    const account = percentageAccounts[i];
    let allocatedAmount: number;

    // Le dernier compte récupère le reste pour éviter les erreurs d'arrondi
    if (i === percentageAccounts.length - 1) {
      allocatedAmount = Math.round((amount - totalAllocated) * 100) / 100;
    } else {
      allocatedAmount = Math.round((amount * account.percentage / 100) * 100) / 100;
      totalAllocated += allocatedAmount;
    }

    childrenData.push({
      user_id: userId,
      account_id: account.id,
      type: 'income',
      amount: allocatedAmount,
      reason: `${reason} → ${account.name} (${account.percentage}%)`,
      description: `Auto-allocation: ${account.percentage}% de ${amount}`,
      date,
      is_auto_allocated: true,
      parent_transaction_id: parent.id,
    });
  }

  const children = await createBulkTransactions(childrenData);

  // Mettre à jour les soldes
  for (const child of children) {
    const account = await getAccountById(child.account_id);
    if (account) {
      const newBalance = Math.round((account.balance + child.amount) * 100) / 100;
      await updateBalance(account.id, newBalance);
    }
  }

  console.log(
    `[TransService] Auto-allocated income: ${amount} → ${children.length} accounts`
  );

  return { parent, children };
}

async function addIncomeToAccount(
  userId: string,
  accountId: string,
  amount: number,
  reason: string,
  date: string,
  description?: string
): Promise<{ parent: Transaction; children: Transaction[] }> {
  const account = await getAccountById(accountId);
  if (!account) {
    throw new Error('Compte non trouvé');
  }

  const transaction = await createTransaction({
    user_id: userId,
    account_id: accountId,
    type: 'income',
    amount,
    reason,
    description,
    date,
    is_auto_allocated: false,
  });

  // Mettre à jour le solde
  const newBalance = Math.round((account.balance + amount) * 100) / 100;
  await updateBalance(accountId, newBalance);

  console.log(
    `[TransService] Income added: ${amount} → ${account.name} (balance: ${newBalance})`
  );

  return { parent: transaction, children: [] };
}

// --- Ajouter une dépense ---

export async function addExpense(
  userId: string,
  accountId: string,
  amount: number,
  reason: string,
  date: string,
  description?: string
): Promise<{ transaction: Transaction; warning: string | null }> {
  if (amount <= 0) {
    throw new Error('Le montant doit être positif');
  }

  const account = await getAccountById(accountId);
  if (!account) {
    throw new Error('Compte non trouvé');
  }

  let warning: string | null = null;
  if (amount > account.balance) {
    warning = `Attention : le montant (${amount}) dépasse le solde du compte "${account.name}" (${account.balance})`;
  }

  const transaction = await createTransaction({
    user_id: userId,
    account_id: accountId,
    type: 'expense',
    amount,
    reason,
    description,
    date,
    is_auto_allocated: false,
  });

  // Réduire le solde
  const newBalance = Math.round((account.balance - amount) * 100) / 100;
  await updateBalance(accountId, newBalance);

  console.log(
    `[TransService] Expense added: ${amount} from ${account.name} (balance: ${newBalance})`
  );

  return { transaction, warning };
}

// --- Modifier une transaction ---

export async function editTransaction(
  transactionId: string,
  newData: TransactionUpdateInput
): Promise<void> {
  const oldTransaction = await getTransactionById(transactionId);
  if (!oldTransaction) {
    throw new Error('Transaction non trouvée');
  }

  // Si c'est une transaction parent auto-allouée
  if (oldTransaction.is_auto_allocated && !oldTransaction.parent_transaction_id) {
    await editAutoAllocatedTransaction(oldTransaction, newData);
    return;
  }

  // Si c'est une transaction enfant auto-allouée → interdire la modification directe
  if (oldTransaction.parent_transaction_id) {
    throw new Error(
      'Cette transaction fait partie d\'une auto-allocation. Modifiez la transaction parent.'
    );
  }

  // Transaction simple
  await editSimpleTransaction(oldTransaction, newData);
}

async function editSimpleTransaction(
  oldTransaction: Transaction,
  newData: TransactionUpdateInput
): Promise<void> {
  const oldAccountId = oldTransaction.account_id;
  const newAccountId = newData.account_id ?? oldAccountId;
  const oldAmount = oldTransaction.amount;
  const newAmount = newData.amount ?? oldAmount;
  const oldType = oldTransaction.type;
  const newType = newData.type ?? oldType;

  // 1. Annuler l'impact de l'ancienne transaction sur l'ancien compte
  const oldAccount = await getAccountById(oldAccountId);
  if (oldAccount) {
    let restoredBalance: number;
    if (oldType === 'income') {
      restoredBalance = oldAccount.balance - oldAmount;
    } else {
      restoredBalance = oldAccount.balance + oldAmount;
    }
    await updateBalance(oldAccountId, Math.round(restoredBalance * 100) / 100);
  }

  // 2. Appliquer l'impact de la nouvelle transaction sur le nouveau compte
  const newAccount = await getAccountById(newAccountId);
  if (newAccount) {
    let updatedBalance: number;
    // Si le compte a changé, on prend le solde actuel du nouveau compte
    // Sinon on prend le solde restauré
    const baseBalance = oldAccountId === newAccountId
      ? (oldAccount ? (oldType === 'income' ? oldAccount.balance - oldAmount : oldAccount.balance + oldAmount) : 0)
      : newAccount.balance;

    if (newType === 'income') {
      updatedBalance = baseBalance + newAmount;
    } else {
      updatedBalance = baseBalance - newAmount;
    }
    await updateBalance(newAccountId, Math.round(updatedBalance * 100) / 100);
  }

  // 3. Mettre à jour la transaction
  await updateTransaction(oldTransaction.id, newData);

  console.log(`[TransService] Transaction edited: ${oldTransaction.id}`);
}

async function editAutoAllocatedTransaction(
  oldParent: Transaction,
  newData: TransactionUpdateInput
): Promise<void> {
  const newAmount = newData.amount ?? oldParent.amount;
  const ratio = newAmount / oldParent.amount;

  // Récupérer les enfants
  const children = await getChildTransactions(oldParent.id);

  for (const child of children) {
    const childAccount = await getAccountById(child.account_id);
    if (!childAccount) continue;

    // Annuler l'ancien montant
    const restoredBalance = childAccount.balance - child.amount;

    // Calculer le nouveau montant
    const newChildAmount = Math.round(child.amount * ratio * 100) / 100;

    // Appliquer le nouveau montant
    const updatedBalance = restoredBalance + newChildAmount;
    await updateBalance(child.account_id, Math.round(updatedBalance * 100) / 100);

    // Mettre à jour la transaction enfant
    await updateTransaction(child.id, {
      amount: newChildAmount,
      reason: newData.reason
        ? `${newData.reason} → ${childAccount.name} (${child.account_name})`
        : undefined,
      date: newData.date,
    });
  }

  // Mettre à jour le parent
  await updateTransaction(oldParent.id, newData);

  console.log(
    `[TransService] Auto-allocated transaction edited: ${oldParent.id}, ratio: ${ratio}`
  );
}

// --- Supprimer une transaction ---

export async function removeTransaction(transactionId: string): Promise<void> {
  const transaction = await getTransactionById(transactionId);
  if (!transaction) {
    throw new Error('Transaction non trouvée');
  }

  // Si c'est un enfant auto-alloué → interdire
  if (transaction.parent_transaction_id) {
    throw new Error(
      'Cette transaction fait partie d\'une auto-allocation. Supprimez la transaction parent.'
    );
  }

  // Si c'est un parent auto-alloué → restaurer les soldes des enfants aussi
  if (transaction.is_auto_allocated && !transaction.parent_transaction_id) {
    await removeAutoAllocatedTransaction(transaction);
    return;
  }

  // Transaction simple → restaurer le solde
  await removeSimpleTransaction(transaction);
}

async function removeSimpleTransaction(transaction: Transaction): Promise<void> {
  const account = await getAccountById(transaction.account_id);
  if (account) {
    let newBalance: number;
    if (transaction.type === 'income') {
      newBalance = account.balance - transaction.amount;
    } else {
      newBalance = account.balance + transaction.amount;
    }
    await updateBalance(account.id, Math.round(newBalance * 100) / 100);
  }

  await deleteTransactionRepo(transaction.id);

  console.log(`[TransService] Transaction deleted: ${transaction.id}`);
}

async function removeAutoAllocatedTransaction(parent: Transaction): Promise<void> {
  const children = await getChildTransactions(parent.id);

  // Restaurer les soldes des enfants
  for (const child of children) {
    const account = await getAccountById(child.account_id);
    if (account) {
      let newBalance: number;
      if (child.type === 'income') {
        newBalance = account.balance - child.amount;
      } else {
        newBalance = account.balance + child.amount;
      }
      await updateBalance(account.id, Math.round(newBalance * 100) / 100);
    }
  }

  // deleteTransactionRepo supprime déjà les enfants
  await deleteTransactionRepo(parent.id);

  console.log(
    `[TransService] Auto-allocated transaction deleted: ${parent.id} (+ ${children.length} children)`
  );
}

// --- Lecture avec filtres ---

export async function getTransactionsWithFilters(
  userId: string,
  filters: TransactionFilters
): Promise<{ data: Transaction[]; total: number }> {
  // Exclure les transactions enfants auto-allouées de la liste principale
  const allTransactions = await getTransactionsByUserId(userId, filters);

  const data = allTransactions.filter(
    (t) => !t.parent_transaction_id
  );

  const total = await getTransactionCount(userId, {
    ...filters,
  });

  return { data, total };
}

// --- Dashboard Stats ---

export async function getDashboardStats(userId: string): Promise<DashboardStats> {
  const { startDate, endDate } = getDateRangeForPeriod('30d');

  const income30d = await getTotalIncome(userId, startDate, endDate);
  const expense30d = await getTotalExpense(userId, startDate, endDate);
  const netFlow = Math.round((income30d - expense30d) * 100) / 100;

  // Calculer le solde total depuis tous les comptes actifs
  const accounts = await getAccountsByUserId(userId);
  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  const accountBalances = accounts.map((acc) => ({
    id: acc.id,
    name: acc.name,
    balance: acc.balance,
    color: acc.color,
    percentage: acc.percentage,
    type: acc.type,
    icon: acc.icon,
  }));

  return {
    totalBalance: Math.round(totalBalance * 100) / 100,
    income30d: Math.round(income30d * 100) / 100,
    expense30d: Math.round(expense30d * 100) / 100,
    netFlow,
    accountBalances,
  };
}
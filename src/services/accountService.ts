import {
  Account,
  AccountCreateInput,
  AccountUpdateInput,
  AccountSummary,
} from '../types/account';
import {
  createAccount,
  getAccountById,
  getAccountsByUserId,
  getPercentageAccounts,
  getUnrelatedAccounts,
  updateAccount,
  updateBalance,
  updatePercentage,
  deleteAccount,
  getTotalPercentage,
  getPercentageAccountCount,
} from '../database/repositories/accountRepository';

// --- Validation des pourcentages ---

export async function validatePercentageTotal(
  userId: string,
  excludeId?: string
): Promise<{ total: number; remaining: number }> {
  const accounts = await getPercentageAccounts(userId);

  let total = 0;
  for (const account of accounts) {
    if (account.id !== excludeId) {
      total += account.percentage;
    }
  }

  return {
    total: Math.round(total * 100) / 100,
    remaining: Math.round((100 - total) * 100) / 100,
  };
}

// --- Création de comptes ---

export async function createPercentageAccount(
  userId: string,
  name: string,
  percentage: number,
  reduceFromAccountId?: string,
  icon?: string,
  color?: string,
  description?: string
): Promise<Account> {
  // Valider le pourcentage demandé
  if (percentage <= 0 || percentage > 100) {
    throw new Error('Le pourcentage doit être entre 1 et 100');
  }

  const { total, remaining } = await validatePercentageTotal(userId);

  // Cas 1: Il y a assez de place sans réduction
  if (percentage <= remaining) {
    const account = await createAccount({
      user_id: userId,
      name,
      type: 'percentage',
      percentage,
      icon,
      color,
      description,
    });

    console.log(`[AccountService] Percentage account created: ${name} (${percentage}%)`);
    return account;
  }

  // Cas 2: Pas assez de place → réduction obligatoire
  if (!reduceFromAccountId) {
    throw new Error(
      `Le total des pourcentages est à ${total}%. ` +
      `Il reste ${remaining}% disponible. ` +
      `Veuillez sélectionner un compte à réduire.`
    );
  }

  // Vérifier que le compte source existe et est un compte %
  const sourceAccount = await getAccountById(reduceFromAccountId);
  if (!sourceAccount) {
    throw new Error('Compte source non trouvé');
  }
  if (sourceAccount.type !== 'percentage') {
    throw new Error('Le compte source doit être un compte à pourcentage');
  }
  if (sourceAccount.is_active !== 1) {
    throw new Error('Le compte source est inactif');
  }

  // Calculer combien il faut réduire
  const amountToReduce = percentage - remaining;

  if (amountToReduce > sourceAccount.percentage) {
    throw new Error(
      `Le compte "${sourceAccount.name}" n'a que ${sourceAccount.percentage}%. ` +
      `Impossible de réduire de ${amountToReduce}%.`
    );
  }

  const newSourcePercentage = sourceAccount.percentage - amountToReduce;
  if (newSourcePercentage < 0) {
    throw new Error('La réduction rendrait le compte source négatif');
  }

  // Réduire le compte source
  await updatePercentage(reduceFromAccountId, newSourcePercentage);
  console.log(
    `[AccountService] Reduced "${sourceAccount.name}" from ${sourceAccount.percentage}% to ${newSourcePercentage}%`
  );

  // Créer le nouveau compte
  const account = await createAccount({
    user_id: userId,
    name,
    type: 'percentage',
    percentage,
    icon,
    color,
    description,
  });

  console.log(`[AccountService] Percentage account created: ${name} (${percentage}%)`);
  return account;
}

export async function createUnrelatedAccount(
  userId: string,
  name: string,
  icon?: string,
  color?: string,
  description?: string
): Promise<Account> {
  const account = await createAccount({
    user_id: userId,
    name,
    type: 'unrelated',
    icon,
    color,
    description,
  });

  console.log(`[AccountService] Unrelated account created: ${name}`);
  return account;
}

// --- Mise à jour des pourcentages ---

export async function updateAccountPercentage(
  accountId: string,
  newPercentage: number,
  adjustAccountId: string
): Promise<void> {
  if (newPercentage <= 0 || newPercentage > 100) {
    throw new Error('Le pourcentage doit être entre 1 et 100');
  }

  const account = await getAccountById(accountId);
  if (!account) {
    throw new Error('Compte non trouvé');
  }
  if (account.type !== 'percentage') {
    throw new Error('Ce compte n\'est pas un compte à pourcentage');
  }

  const adjustAccount = await getAccountById(adjustAccountId);
  if (!adjustAccount) {
    throw new Error('Compte d\'ajustement non trouvé');
  }
  if (adjustAccount.type !== 'percentage') {
    throw new Error('Le compte d\'ajustement doit être un compte à pourcentage');
  }
  if (adjustAccount.id === accountId) {
    throw new Error('Le compte d\'ajustement ne peut pas être le même compte');
  }

  // Calculer la différence
  const diff = newPercentage - account.percentage;
  const newAdjustPercentage = adjustAccount.percentage - diff;

  if (newAdjustPercentage < 0) {
    throw new Error(
      `Le compte "${adjustAccount.name}" n'a que ${adjustAccount.percentage}%. ` +
      `Impossible de réduire de ${diff}%.`
    );
  }

  if (newAdjustPercentage > 100) {
    throw new Error('Le pourcentage du compte d\'ajustement dépasserait 100%');
  }

  // Mettre à jour les deux comptes
  await updatePercentage(accountId, newPercentage);
  await updatePercentage(adjustAccountId, newAdjustPercentage);

  console.log(
    `[AccountService] Updated "${account.name}": ${account.percentage}% → ${newPercentage}%, ` +
    `"${adjustAccount.name}": ${adjustAccount.percentage}% → ${newAdjustPercentage}%`
  );
}

// --- Mise à jour générale ---

export async function updateAccountDetails(
  accountId: string,
  data: AccountUpdateInput
): Promise<Account> {
  await updateAccount(accountId, data);

  const updated = await getAccountById(accountId);
  if (!updated) {
    throw new Error('Compte non trouvé après mise à jour');
  }

  return updated;
}

// --- Suppression ---

export async function deletePercentageAccount(
  accountId: string,
  transferToAccountId: string
): Promise<void> {
  const account = await getAccountById(accountId);
  if (!account) {
    throw new Error('Compte non trouvé');
  }
  if (account.type !== 'percentage') {
    throw new Error('Ce compte n\'est pas un compte à pourcentage');
  }

  // Vérifier qu'il reste au moins un autre compte %
  const pctCount = await getPercentageAccountCount(account.user_id);
  if (pctCount <= 1) {
    throw new Error('Impossible de supprimer le dernier compte à pourcentage');
  }

  const transferAccount = await getAccountById(transferToAccountId);
  if (!transferAccount) {
    throw new Error('Compte de transfert non trouvé');
  }
  if (transferAccount.type !== 'percentage') {
    throw new Error('Le compte de transfert doit être un compte à pourcentage');
  }
  if (transferAccount.id === accountId) {
    throw new Error('Le compte de transfert ne peut pas être le même compte');
  }

  // Transférer le pourcentage
  const newTransferPercentage = transferAccount.percentage + account.percentage;
  await updatePercentage(transferToAccountId, newTransferPercentage);
  console.log(
    `[AccountService] Transferred ${account.percentage}% from "${account.name}" to "${transferAccount.name}" (${transferAccount.percentage}% → ${newTransferPercentage}%)`
  );

  // Transférer le solde si > 0
  if (account.balance > 0) {
    const newTransferBalance = transferAccount.balance + account.balance;
    await updateBalance(transferToAccountId, newTransferBalance);
    console.log(
      `[AccountService] Transferred balance ${account.balance} from "${account.name}" to "${transferAccount.name}"`
    );
  }

  // Soft delete
  await deleteAccount(accountId);
  console.log(`[AccountService] Percentage account deleted: ${account.name}`);
}

export async function deleteUnrelatedAccount(accountId: string): Promise<void> {
  const account = await getAccountById(accountId);
  if (!account) {
    throw new Error('Compte non trouvé');
  }
  if (account.type !== 'unrelated') {
    throw new Error('Ce compte n\'est pas un compte libre');
  }

  await deleteAccount(accountId);
  console.log(`[AccountService] Unrelated account deleted: ${account.name}`);
}

// --- Résumé ---

export async function getAccountsSummary(userId: string): Promise<AccountSummary> {
  const percentageAccounts = await getPercentageAccounts(userId);
  const unrelatedAccounts = await getUnrelatedAccounts(userId);

  const allAccounts = [...percentageAccounts, ...unrelatedAccounts];
  const totalBalance = allAccounts.reduce((sum, acc) => sum + acc.balance, 0);
  const totalPercentage = percentageAccounts.reduce((sum, acc) => sum + acc.percentage, 0);

  return {
    percentage: percentageAccounts,
    unrelated: unrelatedAccounts,
    totalBalance: Math.round(totalBalance * 100) / 100,
    totalPercentage: Math.round(totalPercentage * 100) / 100,
  };
}

// --- Opérations sur le solde ---

export async function addToBalance(
  accountId: string,
  amount: number
): Promise<void> {
  const account = await getAccountById(accountId);
  if (!account) {
    throw new Error('Compte non trouvé');
  }

  const newBalance = account.balance + amount;
  await updateBalance(accountId, Math.round(newBalance * 100) / 100);
}

export async function subtractFromBalance(
  accountId: string,
  amount: number
): Promise<{ newBalance: number; isNegative: boolean }> {
  const account = await getAccountById(accountId);
  if (!account) {
    throw new Error('Compte non trouvé');
  }

  const newBalance = account.balance - amount;
  await updateBalance(accountId, Math.round(newBalance * 100) / 100);

  return {
    newBalance: Math.round(newBalance * 100) / 100,
    isNegative: newBalance < 0,
  };
}
import { generateUUID } from '../../utils/uuid';
import { getDatabase } from '../connection';
import { Account, AccountCreateInput, AccountUpdateInput } from '../../types/account';

export async function createAccount(data: AccountCreateInput): Promise<Account> {
  const db = await getDatabase();
  const id = generateUUID();
  const now = new Date().toISOString();

  await db.runAsync(
    `INSERT INTO accounts (id, user_id, name, type, percentage, balance, icon, color, description, is_active, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, 1, ?, ?);`,
    [
      id,
      data.user_id,
      data.name.trim(),
      data.type,
      data.type === 'percentage' ? (data.percentage ?? 0) : 0,
      data.icon ?? 'wallet',
      data.color ?? '#6366F1',
      data.description ?? '',
      now,
      now,
    ]
  );

  const account = await getAccountById(id);
  if (!account) {
    throw new Error('Failed to create account');
  }

  console.log(`[AccountRepo] Account created: ${account.name} (${account.type}, ${account.percentage}%)`);
  return account;
}

export async function getAccountById(id: string): Promise<Account | null> {
  const db = await getDatabase();

  const row = await db.getFirstAsync<Account>(
    'SELECT * FROM accounts WHERE id = ?;',
    [id]
  );

  return row || null;
}

export async function getAccountsByUserId(userId: string): Promise<Account[]> {
  const db = await getDatabase();

  const rows = await db.getAllAsync<Account>(
    'SELECT * FROM accounts WHERE user_id = ? AND is_active = 1 ORDER BY type ASC, name ASC;',
    [userId]
  );

  return rows;
}

export async function getPercentageAccounts(userId: string): Promise<Account[]> {
  const db = await getDatabase();

  const rows = await db.getAllAsync<Account>(
    `SELECT * FROM accounts 
     WHERE user_id = ? AND type = 'percentage' AND is_active = 1 
     ORDER BY percentage DESC, name ASC;`,
    [userId]
  );

  return rows;
}

export async function getUnrelatedAccounts(userId: string): Promise<Account[]> {
  const db = await getDatabase();

  const rows = await db.getAllAsync<Account>(
    `SELECT * FROM accounts 
     WHERE user_id = ? AND type = 'unrelated' AND is_active = 1 
     ORDER BY name ASC;`,
    [userId]
  );

  return rows;
}

export async function updateAccount(
  id: string,
  data: AccountUpdateInput
): Promise<void> {
  const db = await getDatabase();

  const fields: string[] = [];
  const values: (string | number)[] = [];

  if (data.name !== undefined) {
    fields.push('name = ?');
    values.push(data.name.trim());
  }

  if (data.percentage !== undefined) {
    fields.push('percentage = ?');
    values.push(data.percentage);
  }

  if (data.icon !== undefined) {
    fields.push('icon = ?');
    values.push(data.icon);
  }

  if (data.color !== undefined) {
    fields.push('color = ?');
    values.push(data.color);
  }

  if (data.description !== undefined) {
    fields.push('description = ?');
    values.push(data.description);
  }

  if (fields.length === 0) {
    return;
  }

  fields.push("updated_at = datetime('now')");
  values.push(id);

  await db.runAsync(
    `UPDATE accounts SET ${fields.join(', ')} WHERE id = ?;`,
    values
  );

  console.log(`[AccountRepo] Account updated: ${id}`);
}

export async function updateBalance(
  id: string,
  newBalance: number
): Promise<void> {
  const db = await getDatabase();

  await db.runAsync(
    `UPDATE accounts SET balance = ?, updated_at = datetime('now') WHERE id = ?;`,
    [newBalance, id]
  );

  console.log(`[AccountRepo] Balance updated for ${id}: ${newBalance}`);
}

export async function updatePercentage(
  id: string,
  newPercentage: number
): Promise<void> {
  const db = await getDatabase();

  await db.runAsync(
    `UPDATE accounts SET percentage = ?, updated_at = datetime('now') WHERE id = ?;`,
    [newPercentage, id]
  );

  console.log(`[AccountRepo] Percentage updated for ${id}: ${newPercentage}%`);
}

export async function deleteAccount(id: string): Promise<void> {
  const db = await getDatabase();

  await db.runAsync(
    `UPDATE accounts SET is_active = 0, updated_at = datetime('now') WHERE id = ?;`,
    [id]
  );

  console.log(`[AccountRepo] Account soft-deleted: ${id}`);
}

export async function hardDeleteAccount(id: string): Promise<void> {
  const db = await getDatabase();

  await db.runAsync('DELETE FROM transactions WHERE account_id = ?;', [id]);
  await db.runAsync('DELETE FROM accounts WHERE id = ?;', [id]);

  console.log(`[AccountRepo] Account hard-deleted: ${id}`);
}

export async function getTotalPercentage(userId: string): Promise<number> {
  const db = await getDatabase();

  const row = await db.getFirstAsync<{ total: number }>(
    `SELECT COALESCE(SUM(percentage), 0) as total 
     FROM accounts 
     WHERE user_id = ? AND type = 'percentage' AND is_active = 1;`,
    [userId]
  );

  return row?.total ?? 0;
}

export async function getActiveAccountCount(userId: string): Promise<number> {
  const db = await getDatabase();

  const row = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) as count 
     FROM accounts 
     WHERE user_id = ? AND is_active = 1;`,
    [userId]
  );

  return row?.count ?? 0;
}

export async function getPercentageAccountCount(userId: string): Promise<number> {
  const db = await getDatabase();

  const row = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) as count 
     FROM accounts 
     WHERE user_id = ? AND type = 'percentage' AND is_active = 1;`,
    [userId]
  );

  return row?.count ?? 0;
}
import { generateUUID } from '../../utils/uuid';
import { getDatabase } from '../connection';
import {
  Transaction,
  TransactionCreateInput,
  TransactionUpdateInput,
  TransactionFilters,
} from '../../types/transaction';

export async function createTransaction(
  data: TransactionCreateInput
): Promise<Transaction> {
  const db = await getDatabase();
  const id = generateUUID();
  const now = new Date().toISOString();

  await db.runAsync(
    `INSERT INTO transactions 
     (id, user_id, account_id, type, amount, reason, description, date, is_auto_allocated, parent_transaction_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [
      id,
      data.user_id,
      data.account_id,
      data.type,
      data.amount,
      data.reason.trim(),
      data.description?.trim() ?? '',
      data.date,
      data.is_auto_allocated ? 1 : 0,
      data.parent_transaction_id ?? null,
      now,
      now,
    ]
  );

  const transaction = await getTransactionById(id);
  if (!transaction) {
    throw new Error('Failed to create transaction');
  }

  console.log(
    `[TransRepo] Transaction created: ${transaction.type} ${transaction.amount} → ${transaction.reason}`
  );
  return transaction;
}

export async function createBulkTransactions(
  dataArray: TransactionCreateInput[]
): Promise<Transaction[]> {
  const db = await getDatabase();
  const transactions: Transaction[] = [];

  for (const data of dataArray) {
    const id = generateUUID();
    const now = new Date().toISOString();

    await db.runAsync(
      `INSERT INTO transactions 
       (id, user_id, account_id, type, amount, reason, description, date, is_auto_allocated, parent_transaction_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        id,
        data.user_id,
        data.account_id,
        data.type,
        data.amount,
        data.reason.trim(),
        data.description?.trim() ?? '',
        data.date,
        data.is_auto_allocated ? 1 : 0,
        data.parent_transaction_id ?? null,
        now,
        now,
      ]
    );

    const transaction = await getTransactionById(id);
    if (transaction) {
      transactions.push(transaction);
    }
  }

  console.log(
    `[TransRepo] Bulk created: ${transactions.length} transactions`
  );
  return transactions;
}

export async function getTransactionById(
  id: string
): Promise<Transaction | null> {
  const db = await getDatabase();

  const row = await db.getFirstAsync<Transaction>(
    `SELECT t.*, 
            a.name as account_name, 
            a.color as account_color, 
            a.icon as account_icon
     FROM transactions t
     LEFT JOIN accounts a ON t.account_id = a.id
     WHERE t.id = ?;`,
    [id]
  );

  return row || null;
}

export async function getTransactionsByUserId(
  userId: string,
  filters?: TransactionFilters
): Promise<Transaction[]> {
  const db = await getDatabase();

  let query = `
    SELECT t.*, 
           a.name as account_name, 
           a.color as account_color, 
           a.icon as account_icon
    FROM transactions t
    LEFT JOIN accounts a ON t.account_id = a.id
    WHERE t.user_id = ?`;

  const params: (string | number)[] = [userId];

  if (filters) {
    const { whereClause, filterParams } = buildFilterClauses(filters);
    query += whereClause;
    params.push(...filterParams);
  }

  query += ' ORDER BY t.date DESC, t.created_at DESC';

  if (filters?.limit) {
    query += ' LIMIT ?';
    params.push(filters.limit);

    if (filters.page && filters.page > 1) {
      query += ' OFFSET ?';
      params.push((filters.page - 1) * filters.limit);
    }
  }

  const rows = await db.getAllAsync<Transaction>(query + ';', params);
  return rows;
}

export async function getTransactionsByAccountId(
  accountId: string,
  filters?: TransactionFilters
): Promise<Transaction[]> {
  const db = await getDatabase();

  let query = `
    SELECT t.*, 
           a.name as account_name, 
           a.color as account_color, 
           a.icon as account_icon
    FROM transactions t
    LEFT JOIN accounts a ON t.account_id = a.id
    WHERE t.account_id = ?`;

  const params: (string | number)[] = [accountId];

  if (filters) {
    const { whereClause, filterParams } = buildFilterClauses(filters);
    query += whereClause;
    params.push(...filterParams);
  }

  query += ' ORDER BY t.date DESC, t.created_at DESC';

  if (filters?.limit) {
    query += ' LIMIT ?';
    params.push(filters.limit);
  }

  const rows = await db.getAllAsync<Transaction>(query + ';', params);
  return rows;
}

export async function updateTransaction(
  id: string,
  data: TransactionUpdateInput
): Promise<void> {
  const db = await getDatabase();

  const fields: string[] = [];
  const values: (string | number)[] = [];

  if (data.amount !== undefined) {
    fields.push('amount = ?');
    values.push(data.amount);
  }

  if (data.reason !== undefined) {
    fields.push('reason = ?');
    values.push(data.reason.trim());
  }

  if (data.description !== undefined) {
    fields.push('description = ?');
    values.push(data.description.trim());
  }

  if (data.date !== undefined) {
    fields.push('date = ?');
    values.push(data.date);
  }

  if (data.account_id !== undefined) {
    fields.push('account_id = ?');
    values.push(data.account_id);
  }

  if (data.type !== undefined) {
    fields.push('type = ?');
    values.push(data.type);
  }

  if (fields.length === 0) {
    return;
  }

  fields.push("updated_at = datetime('now')");
  values.push(id);

  await db.runAsync(
    `UPDATE transactions SET ${fields.join(', ')} WHERE id = ?;`,
    values
  );

  console.log(`[TransRepo] Transaction updated: ${id}`);
}

export async function deleteTransaction(id: string): Promise<void> {
  const db = await getDatabase();

  // Supprimer les transactions enfants (auto-allocation)
  await db.runAsync(
    'DELETE FROM transactions WHERE parent_transaction_id = ?;',
    [id]
  );

  // Supprimer la transaction elle-même
  await db.runAsync('DELETE FROM transactions WHERE id = ?;', [id]);

  console.log(`[TransRepo] Transaction deleted: ${id}`);
}

export async function getChildTransactions(
  parentId: string
): Promise<Transaction[]> {
  const db = await getDatabase();

  const rows = await db.getAllAsync<Transaction>(
    `SELECT t.*, 
            a.name as account_name, 
            a.color as account_color, 
            a.icon as account_icon
     FROM transactions t
     LEFT JOIN accounts a ON t.account_id = a.id
     WHERE t.parent_transaction_id = ?
     ORDER BY a.name ASC;`,
    [parentId]
  );

  return rows;
}

export async function getRecentTransactions(
  userId: string,
  limit: number = 10
): Promise<Transaction[]> {
  return getTransactionsByUserId(userId, { limit });
}

export async function getTransactionsByDateRange(
  userId: string,
  startDate: string,
  endDate: string
): Promise<Transaction[]> {
  return getTransactionsByUserId(userId, { startDate, endDate });
}

export async function getTotalIncome(
  userId: string,
  startDate: string,
  endDate: string
): Promise<number> {
  const db = await getDatabase();

  const row = await db.getFirstAsync<{ total: number }>(
    `SELECT COALESCE(SUM(amount), 0) as total
     FROM transactions
     WHERE user_id = ? 
       AND type = 'income' 
       AND date >= ? 
       AND date <= ?
       AND parent_transaction_id IS NULL;`,
    [userId, startDate, endDate]
  );

  return row?.total ?? 0;
}

export async function getTotalExpense(
  userId: string,
  startDate: string,
  endDate: string
): Promise<number> {
  const db = await getDatabase();

  const row = await db.getFirstAsync<{ total: number }>(
    `SELECT COALESCE(SUM(amount), 0) as total
     FROM transactions
     WHERE user_id = ? 
       AND type = 'expense' 
       AND date >= ? 
       AND date <= ?;`,
    [userId, startDate, endDate]
  );

  return row?.total ?? 0;
}

export async function searchTransactions(
  userId: string,
  query: string
): Promise<Transaction[]> {
  const db = await getDatabase();
  const searchTerm = `%${query.trim()}%`;

  const rows = await db.getAllAsync<Transaction>(
    `SELECT t.*, 
            a.name as account_name, 
            a.color as account_color, 
            a.icon as account_icon
     FROM transactions t
     LEFT JOIN accounts a ON t.account_id = a.id
     WHERE t.user_id = ? 
       AND (t.reason LIKE ? OR t.description LIKE ? OR a.name LIKE ?)
     ORDER BY t.date DESC, t.created_at DESC;`,
    [userId, searchTerm, searchTerm, searchTerm]
  );

  return rows;
}

export async function getTransactionCount(
  userId: string,
  filters?: TransactionFilters
): Promise<number> {
  const db = await getDatabase();

  let query = `
    SELECT COUNT(*) as count
    FROM transactions t
    LEFT JOIN accounts a ON t.account_id = a.id
    WHERE t.user_id = ?`;

  const params: (string | number)[] = [userId];

  if (filters) {
    const { whereClause, filterParams } = buildFilterClauses(filters);
    query += whereClause;
    params.push(...filterParams);
  }

  const row = await db.getFirstAsync<{ count: number }>(query + ';', params);
  return row?.count ?? 0;
}

// --- Helper interne ---

function buildFilterClauses(filters: TransactionFilters): {
  whereClause: string;
  filterParams: (string | number)[];
} {
  let whereClause = '';
  const filterParams: (string | number)[] = [];

  if (filters.accountId) {
    whereClause += ' AND t.account_id = ?';
    filterParams.push(filters.accountId);
  }

  if (filters.accountType) {
    whereClause += ' AND a.type = ?';
    filterParams.push(filters.accountType);
  }

  if (filters.type) {
    whereClause += ' AND t.type = ?';
    filterParams.push(filters.type);
  }

  if (filters.startDate) {
    whereClause += ' AND t.date >= ?';
    filterParams.push(filters.startDate);
  }

  if (filters.endDate) {
    whereClause += ' AND t.date <= ?';
    filterParams.push(filters.endDate);
  }

  if (filters.search) {
    whereClause += ' AND (t.reason LIKE ? OR t.description LIKE ? OR a.name LIKE ?)';
    const searchTerm = `%${filters.search.trim()}%`;
    filterParams.push(searchTerm, searchTerm, searchTerm);
  }

  return { whereClause, filterParams };
}
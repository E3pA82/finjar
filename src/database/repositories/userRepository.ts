import { generateUUID } from '../../utils/uuid';
import { getDatabase } from '../connection';
import { User, UserUpdateInput } from '../../types/user';

export async function createUser(
  username: string,
  email: string,
  passwordHash: string,
  selectedCurrency: string = 'MGA'
): Promise<User> {
  const db = await getDatabase();
  const id = generateUUID();
  const now = new Date().toISOString();

  await db.runAsync(
    `INSERT INTO users (id, username, email, password_hash, selected_currency, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?);`,
    [id, username.trim(), email.trim().toLowerCase(), passwordHash, selectedCurrency, now, now]
  );

  const user = await getUserById(id);
  if (!user) {
    throw new Error('Failed to create user');
  }

  console.log(`[UserRepo] User created: ${user.username} (${user.id})`);
  return user;
}

export async function getUserById(id: string): Promise<User | null> {
  const db = await getDatabase();

  const row = await db.getFirstAsync<User>(
    'SELECT * FROM users WHERE id = ?;',
    [id]
  );

  return row || null;
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const db = await getDatabase();

  const row = await db.getFirstAsync<User>(
    'SELECT * FROM users WHERE email = ?;',
    [email.trim().toLowerCase()]
  );

  return row || null;
}

export async function getUserByUsername(username: string): Promise<User | null> {
  const db = await getDatabase();

  const row = await db.getFirstAsync<User>(
    'SELECT * FROM users WHERE username = ?;',
    [username.trim()]
  );

  return row || null;
}

export async function updateUser(
  id: string,
  data: UserUpdateInput
): Promise<void> {
  const db = await getDatabase();

  const fields: string[] = [];
  const values: (string | number)[] = [];

  if (data.username !== undefined) {
    fields.push('username = ?');
    values.push(data.username.trim());
  }

  if (data.email !== undefined) {
    fields.push('email = ?');
    values.push(data.email.trim().toLowerCase());
  }

  if (data.selected_currency !== undefined) {
    fields.push('selected_currency = ?');
    values.push(data.selected_currency);
  }

  if (fields.length === 0) {
    return;
  }

  fields.push("updated_at = datetime('now')");
  values.push(id);

  await db.runAsync(
    `UPDATE users SET ${fields.join(', ')} WHERE id = ?;`,
    values
  );

  console.log(`[UserRepo] User updated: ${id}`);
}

export async function updateCurrency(
  userId: string,
  currency: string
): Promise<void> {
  const db = await getDatabase();

  await db.runAsync(
    `UPDATE users SET selected_currency = ?, updated_at = datetime('now') WHERE id = ?;`,
    [currency, userId]
  );

  console.log(`[UserRepo] Currency updated to ${currency} for user ${userId}`);
}

export async function deleteUser(id: string): Promise<void> {
  const db = await getDatabase();

  await db.runAsync('DELETE FROM transactions WHERE user_id = ?;', [id]);
  await db.runAsync('DELETE FROM accounts WHERE user_id = ?;', [id]);
  await db.runAsync('DELETE FROM settings WHERE user_id = ?;', [id]);
  await db.runAsync('DELETE FROM users WHERE id = ?;', [id]);

  console.log(`[UserRepo] User deleted: ${id}`);
}

export async function userExistsByEmail(email: string): Promise<boolean> {
  const user = await getUserByEmail(email);
  return user !== null;
}

export async function userExistsByUsername(username: string): Promise<boolean> {
  const user = await getUserByUsername(username);
  return user !== null;
}
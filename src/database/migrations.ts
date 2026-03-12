import { SQLiteDatabase } from 'expo-sqlite';

interface Migration {
  version: number;
  name: string;
  sql: string[];
}

const migrations: Migration[] = [
  {
    version: 1,
    name: 'create_initial_tables',
    sql: [
      // Table users
      `CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        selected_currency TEXT NOT NULL DEFAULT 'MGA',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );`,

      // Table accounts
      `CREATE TABLE IF NOT EXISTS accounts (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        name TEXT NOT NULL,
        type TEXT NOT NULL CHECK(type IN ('percentage', 'unrelated')),
        percentage REAL DEFAULT 0,
        balance REAL NOT NULL DEFAULT 0,
        icon TEXT DEFAULT 'wallet',
        color TEXT DEFAULT '#6366F1',
        description TEXT,
        is_active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (user_id) REFERENCES users(id)
      );`,

      // Table transactions
      `CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        account_id TEXT NOT NULL,
        type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
        amount REAL NOT NULL,
        reason TEXT,
        description TEXT,
        date TEXT NOT NULL,
        is_auto_allocated INTEGER NOT NULL DEFAULT 0,
        parent_transaction_id TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (account_id) REFERENCES accounts(id),
        FOREIGN KEY (parent_transaction_id) REFERENCES transactions(id)
      );`,

      // Table settings
      `CREATE TABLE IF NOT EXISTS settings (
        key TEXT NOT NULL,
        value TEXT NOT NULL,
        user_id TEXT NOT NULL,
        PRIMARY KEY (key, user_id),
        FOREIGN KEY (user_id) REFERENCES users(id)
      );`,

      // Index pour performances
      `CREATE INDEX IF NOT EXISTS idx_transactions_user_date 
        ON transactions(user_id, date);`,

      `CREATE INDEX IF NOT EXISTS idx_transactions_account 
        ON transactions(account_id);`,

      `CREATE INDEX IF NOT EXISTS idx_accounts_user 
        ON accounts(user_id);`,

      `CREATE INDEX IF NOT EXISTS idx_transactions_parent 
        ON transactions(parent_transaction_id);`,
    ],
  },
];

async function getMigrationVersion(db: SQLiteDatabase): Promise<number> {
  try {
    await db.execAsync(
      `CREATE TABLE IF NOT EXISTS migration_version (
        id INTEGER PRIMARY KEY CHECK(id = 1),
        version INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );`
    );

    const row = await db.getFirstAsync<{ version: number }>(
      'SELECT version FROM migration_version WHERE id = 1;'
    );

    if (row) {
      return row.version;
    }

    // Insérer version initiale
    await db.runAsync(
      'INSERT INTO migration_version (id, version) VALUES (1, 0);'
    );

    return 0;
  } catch (error) {
    console.error('[DB] Error getting migration version:', error);
    return 0;
  }
}

async function setMigrationVersion(
  db: SQLiteDatabase,
  version: number
): Promise<void> {
  await db.runAsync(
    `UPDATE migration_version 
     SET version = ?, updated_at = datetime('now') 
     WHERE id = 1;`,
    [version]
  );
}

export async function runMigrations(db: SQLiteDatabase): Promise<void> {
  const currentVersion = await getMigrationVersion(db);
  console.log(`[DB] Current migration version: ${currentVersion}`);

  const pendingMigrations = migrations.filter(
    (m) => m.version > currentVersion
  );

  if (pendingMigrations.length === 0) {
    console.log('[DB] No pending migrations');
    return;
  }

  console.log(`[DB] Running ${pendingMigrations.length} migration(s)...`);

  for (const migration of pendingMigrations) {
    console.log(
      `[DB] Running migration v${migration.version}: ${migration.name}`
    );

    try {
      for (const sql of migration.sql) {
        await db.execAsync(sql);
      }

      await setMigrationVersion(db, migration.version);
      console.log(`[DB] Migration v${migration.version} completed`);
    } catch (error) {
      console.error(
        `[DB] Migration v${migration.version} failed:`,
        error
      );
      throw error;
    }
  }

  console.log('[DB] All migrations completed successfully');
}

export async function verifyTables(db: SQLiteDatabase): Promise<void> {
  const tables = await db.getAllAsync<{ name: string }>(
    `SELECT name FROM sqlite_master 
     WHERE type='table' 
     AND name NOT LIKE 'sqlite_%'
     ORDER BY name;`
  );

  console.log('[DB] Tables in database:');
  tables.forEach((table) => {
    console.log(`  - ${table.name}`);
  });
}
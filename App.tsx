import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { getDatabase } from './src/database/connection';
import { runMigrations } from './src/database/migrations';
import { createUser, deleteUser } from './src/database/repositories/userRepository';
import {
  createAccount,
  hardDeleteAccount,
} from './src/database/repositories/accountRepository';
import {
  createTransaction,
  createBulkTransactions,
  getTransactionById,
  getTransactionsByUserId,
  getTransactionsByAccountId,
  updateTransaction,
  deleteTransaction,
  getChildTransactions,
  getRecentTransactions,
  getTotalIncome,
  getTotalExpense,
  searchTransactions,
  getTransactionCount,
} from './src/database/repositories/transactionRepository';

interface TestResult {
  name: string;
  status: 'pass' | 'fail';
  detail: string;
}

export default function App(): JSX.Element {
  const [status, setStatus] = useState<'loading' | 'done'>('loading');
  const [tests, setTests] = useState<TestResult[]>([]);

  useEffect(() => {
    runTests();
  }, []);

  async function runTests() {
    const results: TestResult[] = [];

    try {
      const db = await getDatabase();
      await runMigrations(db);

      // Nettoyer
      await db.runAsync('DELETE FROM transactions;');
      await db.runAsync('DELETE FROM accounts;');
      await db.runAsync('DELETE FROM settings;');
      await db.runAsync('DELETE FROM users;');

      // Setup : user + 2 comptes
      const user = await createUser('TestUser', 'test@trans.com', 'hash123');
      const necAccount = await createAccount({
        user_id: user.id,
        name: 'NEC',
        type: 'percentage',
        percentage: 55,
        icon: 'home',
        color: '#6366F1',
      });
      const ffaAccount = await createAccount({
        user_id: user.id,
        name: 'FFA',
        type: 'percentage',
        percentage: 10,
        icon: 'trending-up',
        color: '#EC4899',
      });

      results.push({
        name: 'Setup',
        status: 'pass',
        detail: `User + 2 comptes créés`,
      });

      // Test 1: createTransaction (income)
      const income1 = await createTransaction({
        user_id: user.id,
        account_id: necAccount.id,
        type: 'income',
        amount: 500000,
        reason: 'Salaire Janvier',
        description: 'Salaire mensuel',
        date: '2025-01-15',
      });
      results.push({
        name: 'createTransaction (income)',
        status:
          income1.type === 'income' &&
          income1.amount === 500000 &&
          income1.reason === 'Salaire Janvier'
            ? 'pass'
            : 'fail',
        detail: `${income1.type}: ${income1.amount} - ${income1.reason}`,
      });

      // Test 2: createTransaction (expense)
      const expense1 = await createTransaction({
        user_id: user.id,
        account_id: necAccount.id,
        type: 'expense',
        amount: 50000,
        reason: 'Courses',
        date: '2025-01-16',
      });
      results.push({
        name: 'createTransaction (expense)',
        status: expense1.type === 'expense' && expense1.amount === 50000 ? 'pass' : 'fail',
        detail: `${expense1.type}: ${expense1.amount} - ${expense1.reason}`,
      });

      // Test 3: Transaction avec account_name jointure
      results.push({
        name: 'JOIN account_name',
        status: income1.account_name === 'NEC' ? 'pass' : 'fail',
        detail: `account_name: ${income1.account_name}`,
      });

      // Test 4: getTransactionById
      const found = await getTransactionById(income1.id);
      results.push({
        name: 'getTransactionById',
        status: found !== null && found.id === income1.id ? 'pass' : 'fail',
        detail: found ? `Trouvé: ${found.reason}` : 'Non trouvé',
      });

      // Test 5: createBulkTransactions (auto-allocation)
      const parentId = income1.id;
      const bulkData = [
        {
          user_id: user.id,
          account_id: necAccount.id,
          type: 'income' as const,
          amount: 275000,
          reason: 'Auto: NEC 55%',
          date: '2025-01-20',
          is_auto_allocated: true,
          parent_transaction_id: parentId,
        },
        {
          user_id: user.id,
          account_id: ffaAccount.id,
          type: 'income' as const,
          amount: 50000,
          reason: 'Auto: FFA 10%',
          date: '2025-01-20',
          is_auto_allocated: true,
          parent_transaction_id: parentId,
        },
      ];
      const bulkResult = await createBulkTransactions(bulkData);
      results.push({
        name: 'createBulkTransactions',
        status:
          bulkResult.length === 2 &&
          bulkResult[0].is_auto_allocated === 1 &&
          bulkResult[0].parent_transaction_id === parentId
            ? 'pass'
            : 'fail',
        detail: `${bulkResult.length} transactions créées, auto_allocated: ${bulkResult[0].is_auto_allocated}`,
      });

      // Test 6: getChildTransactions
      const children = await getChildTransactions(parentId);
      results.push({
        name: 'getChildTransactions',
        status: children.length === 2 ? 'pass' : 'fail',
        detail: `${children.length} enfants: ${children.map((c) => c.reason).join(', ')}`,
      });

      // Test 7: getTransactionsByUserId
      const allTrans = await getTransactionsByUserId(user.id);
      results.push({
        name: 'getTransactionsByUserId',
        status: allTrans.length === 4 ? 'pass' : 'fail',
        detail: `${allTrans.length} transactions trouvées`,
      });

      // Test 8: getTransactionsByAccountId
      const necTrans = await getTransactionsByAccountId(necAccount.id);
      results.push({
        name: 'getTransactionsByAccountId',
        status: necTrans.length === 3 ? 'pass' : 'fail',
        detail: `NEC: ${necTrans.length} transactions`,
      });

      // Test 9: Filtres — par type
      const incomeOnly = await getTransactionsByUserId(user.id, {
        type: 'income',
      });
      results.push({
        name: 'Filter by type',
        status:
          incomeOnly.length === 3 &&
          incomeOnly.every((t) => t.type === 'income')
            ? 'pass'
            : 'fail',
        detail: `Income only: ${incomeOnly.length} (attendu: 3)`,
      });

      // Test 10: Filtres — par date range
      const dateFiltered = await getTransactionsByUserId(user.id, {
        startDate: '2025-01-16',
        endDate: '2025-01-20',
      });
      results.push({
        name: 'Filter by date range',
        status: dateFiltered.length === 3 ? 'pass' : 'fail',
        detail: `16-20 Jan: ${dateFiltered.length} transactions (attendu: 3)`,
      });

      // Test 11: Filtres — par compte spécifique
      const ffaOnly = await getTransactionsByUserId(user.id, {
        accountId: ffaAccount.id,
      });
      results.push({
        name: 'Filter by accountId',
        status: ffaOnly.length === 1 ? 'pass' : 'fail',
        detail: `FFA: ${ffaOnly.length} transaction(s)`,
      });

      // Test 12: Filtres — par type de compte
      const pctOnly = await getTransactionsByUserId(user.id, {
        accountType: 'percentage',
      });
      results.push({
        name: 'Filter by accountType',
        status: pctOnly.length === 4 ? 'pass' : 'fail',
        detail: `Percentage accounts: ${pctOnly.length} transactions`,
      });

      // Test 13: getRecentTransactions (limit)
      const recent = await getRecentTransactions(user.id, 2);
      results.push({
        name: 'getRecentTransactions (limit 2)',
        status: recent.length === 2 ? 'pass' : 'fail',
        detail: `${recent.length} transactions récentes`,
      });

      // Test 14: getTotalIncome
      const totalIncome = await getTotalIncome(
        user.id,
        '2025-01-01',
        '2025-01-31'
      );
      results.push({
        name: 'getTotalIncome',
        status: totalIncome === 500000 ? 'pass' : 'fail',
        detail: `Total income: ${totalIncome} (attendu: 500000, sans enfants)`,
      });

      // Test 15: getTotalExpense
      const totalExpense = await getTotalExpense(
        user.id,
        '2025-01-01',
        '2025-01-31'
      );
      results.push({
        name: 'getTotalExpense',
        status: totalExpense === 50000 ? 'pass' : 'fail',
        detail: `Total expense: ${totalExpense} (attendu: 50000)`,
      });

      // Test 16: searchTransactions
      const searchResult = await searchTransactions(user.id, 'Salaire');
      results.push({
        name: 'searchTransactions',
        status:
          searchResult.length >= 1 &&
          searchResult.some((t) => t.reason.includes('Salaire'))
            ? 'pass'
            : 'fail',
        detail: `Recherche "Salaire": ${searchResult.length} résultat(s)`,
      });

      // Test 17: searchTransactions par nom de compte
      const searchByAccount = await searchTransactions(user.id, 'FFA');
      results.push({
        name: 'search by account name',
        status: searchByAccount.length >= 1 ? 'pass' : 'fail',
        detail: `Recherche "FFA": ${searchByAccount.length} résultat(s)`,
      });

      // Test 18: updateTransaction
      await updateTransaction(expense1.id, {
        amount: 75000,
        reason: 'Courses modifiées',
      });
      const updated = await getTransactionById(expense1.id);
      results.push({
        name: 'updateTransaction',
        status:
          updated !== null &&
          updated.amount === 75000 &&
          updated.reason === 'Courses modifiées'
            ? 'pass'
            : 'fail',
        detail: updated
          ? `${updated.reason}: ${updated.amount}`
          : 'Non trouvé',
      });

      // Test 19: getTransactionCount
      const count = await getTransactionCount(user.id);
      results.push({
        name: 'getTransactionCount',
        status: count === 4 ? 'pass' : 'fail',
        detail: `Count: ${count} (attendu: 4)`,
      });

      // Test 20: deleteTransaction (avec enfants)
      await deleteTransaction(income1.id);
      const afterDelete = await getTransactionsByUserId(user.id);
      const childrenAfter = await getChildTransactions(income1.id);
      results.push({
        name: 'deleteTransaction (+ enfants)',
        status:
          afterDelete.length === 1 && childrenAfter.length === 0
            ? 'pass'
            : 'fail',
        detail: `Restantes: ${afterDelete.length} (attendu: 1), Enfants: ${childrenAfter.length} (attendu: 0)`,
      });

      // Nettoyage
      await db.runAsync('DELETE FROM transactions;');
      await hardDeleteAccount(necAccount.id);
      await hardDeleteAccount(ffaAccount.id);
      await deleteUser(user.id);
    } catch (error) {
      results.push({
        name: 'Error',
        status: 'fail',
        detail: String(error),
      });
    }

    setTests(results);
    setStatus('done');
  }

  const passCount = tests.filter((t) => t.status === 'pass').length;
  const failCount = tests.filter((t) => t.status === 'fail').length;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <Text style={styles.title}>FinJar</Text>
      <Text style={styles.subtitle}>Test TransactionRepository</Text>

      {status === 'loading' ? (
        <ActivityIndicator color="#6366F1" size="large" />
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.summary}>
            <Text
              style={[
                styles.summaryText,
                { color: failCount === 0 ? '#22C55E' : '#EF4444' },
              ]}
            >
              ✓ {passCount} passés   ✗ {failCount} échoués
            </Text>
          </View>

          {tests.map((test, index) => (
            <View
              key={index}
              style={[
                styles.testRow,
                {
                  borderLeftColor:
                    test.status === 'pass' ? '#22C55E' : '#EF4444',
                },
              ]}
            >
              <Text
                style={[
                  styles.testIcon,
                  { color: test.status === 'pass' ? '#22C55E' : '#EF4444' },
                ]}
              >
                {test.status === 'pass' ? '✓' : '✗'}
              </Text>
              <View style={styles.testInfo}>
                <Text style={styles.testName}>{test.name}</Text>
                <Text style={styles.testDetail}>{test.detail}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    paddingTop: 60,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#e94560',
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 20,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  summary: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  summaryText: {
    fontSize: 18,
    fontWeight: '600',
  },
  testRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 4,
  },
  testIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  testInfo: {
    flex: 1,
  },
  testName: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  testDetail: {
    color: '#94A3B8',
    fontSize: 12,
  },
});
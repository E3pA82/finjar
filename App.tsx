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
  getAccountById,
  getAccountsByUserId,
  getPercentageAccounts,
  getUnrelatedAccounts,
  updateAccount,
  updateBalance,
  updatePercentage,
  deleteAccount,
  getTotalPercentage,
  getActiveAccountCount,
  getPercentageAccountCount,
  hardDeleteAccount,
} from './src/database/repositories/accountRepository';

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
      // Init DB
      const db = await getDatabase();
      await runMigrations(db);

      // Nettoyer
      await db.runAsync('DELETE FROM transactions;');
      await db.runAsync('DELETE FROM accounts;');
      await db.runAsync('DELETE FROM settings;');
      await db.runAsync('DELETE FROM users;');

      // Créer un user de test
      const user = await createUser('TestUser', 'test@account.com', 'hash123');

      results.push({
        name: 'Setup',
        status: 'pass',
        detail: `User créé: ${user.username}`,
      });

      // Test 1: Créer un compte à pourcentage
      const necAccount = await createAccount({
        user_id: user.id,
        name: 'NEC - Nécessités',
        type: 'percentage',
        percentage: 55,
        icon: 'home',
        color: '#6366F1',
        description: 'Dépenses essentielles',
      });
      results.push({
        name: 'createAccount (%)',
        status:
          necAccount.name === 'NEC - Nécessités' &&
          necAccount.percentage === 55 &&
          necAccount.type === 'percentage'
            ? 'pass'
            : 'fail',
        detail: `${necAccount.name} - ${necAccount.percentage}% - balance: ${necAccount.balance}`,
      });

      // Test 2: Créer un deuxième compte à pourcentage
      const ffaAccount = await createAccount({
        user_id: user.id,
        name: 'FFA - Liberté Financière',
        type: 'percentage',
        percentage: 10,
        icon: 'trending-up',
        color: '#EC4899',
      });
      results.push({
        name: 'createAccount (% #2)',
        status: ffaAccount.percentage === 10 ? 'pass' : 'fail',
        detail: `${ffaAccount.name} - ${ffaAccount.percentage}%`,
      });

      // Test 3: Créer un compte libre (unrelated)
      const savingsAccount = await createAccount({
        user_id: user.id,
        name: 'Épargne Vacances',
        type: 'unrelated',
        icon: 'airplane',
        color: '#F59E0B',
        description: 'Pour les vacances',
      });
      results.push({
        name: 'createAccount (unrelated)',
        status:
          savingsAccount.type === 'unrelated' &&
          savingsAccount.percentage === 0
            ? 'pass'
            : 'fail',
        detail: `${savingsAccount.name} - type: ${savingsAccount.type} - %: ${savingsAccount.percentage}`,
      });

      // Test 4: getAccountById
      const found = await getAccountById(necAccount.id);
      results.push({
        name: 'getAccountById',
        status: found !== null && found.id === necAccount.id ? 'pass' : 'fail',
        detail: found ? `Trouvé: ${found.name}` : 'Non trouvé',
      });

      // Test 5: getAccountsByUserId (tous les comptes actifs)
      const allAccounts = await getAccountsByUserId(user.id);
      results.push({
        name: 'getAccountsByUserId',
        status: allAccounts.length === 3 ? 'pass' : 'fail',
        detail: `${allAccounts.length} comptes trouvés: ${allAccounts.map((a) => a.name).join(', ')}`,
      });

      // Test 6: getPercentageAccounts
      const pctAccounts = await getPercentageAccounts(user.id);
      results.push({
        name: 'getPercentageAccounts',
        status:
          pctAccounts.length === 2 &&
          pctAccounts.every((a) => a.type === 'percentage')
            ? 'pass'
            : 'fail',
        detail: `${pctAccounts.length} comptes %: ${pctAccounts.map((a) => `${a.name}(${a.percentage}%)`).join(', ')}`,
      });

      // Test 7: getUnrelatedAccounts
      const freeAccounts = await getUnrelatedAccounts(user.id);
      results.push({
        name: 'getUnrelatedAccounts',
        status:
          freeAccounts.length === 1 &&
          freeAccounts[0].type === 'unrelated'
            ? 'pass'
            : 'fail',
        detail: `${freeAccounts.length} comptes libres: ${freeAccounts.map((a) => a.name).join(', ')}`,
      });

      // Test 8: getTotalPercentage
      const totalPct = await getTotalPercentage(user.id);
      results.push({
        name: 'getTotalPercentage',
        status: totalPct === 65 ? 'pass' : 'fail',
        detail: `Total: ${totalPct}% (attendu: 65%)`,
      });

      // Test 9: updateAccount (nom + description)
      await updateAccount(necAccount.id, {
        name: 'NEC - Nécessités Modifié',
        description: 'Description modifiée',
      });
      const updatedNec = await getAccountById(necAccount.id);
      results.push({
        name: 'updateAccount',
        status:
          updatedNec !== null &&
          updatedNec.name === 'NEC - Nécessités Modifié' &&
          updatedNec.description === 'Description modifiée'
            ? 'pass'
            : 'fail',
        detail: updatedNec
          ? `Nom: ${updatedNec.name}, Desc: ${updatedNec.description}`
          : 'Non trouvé',
      });

      // Test 10: updateBalance
      await updateBalance(necAccount.id, 150000);
      const balanceUpdated = await getAccountById(necAccount.id);
      results.push({
        name: 'updateBalance',
        status:
          balanceUpdated !== null && balanceUpdated.balance === 150000
            ? 'pass'
            : 'fail',
        detail: `Balance: ${balanceUpdated?.balance} (attendu: 150000)`,
      });

      // Test 11: updatePercentage
      await updatePercentage(necAccount.id, 50);
      const pctUpdated = await getAccountById(necAccount.id);
      results.push({
        name: 'updatePercentage',
        status:
          pctUpdated !== null && pctUpdated.percentage === 50
            ? 'pass'
            : 'fail',
        detail: `Percentage: ${pctUpdated?.percentage}% (attendu: 50%)`,
      });

      // Test 12: getTotalPercentage après modification
      const newTotal = await getTotalPercentage(user.id);
      results.push({
        name: 'getTotalPercentage (après update)',
        status: newTotal === 60 ? 'pass' : 'fail',
        detail: `Total: ${newTotal}% (attendu: 60% → 50+10)`,
      });

      // Test 13: deleteAccount (soft delete)
      await deleteAccount(savingsAccount.id);
      const deletedAccount = await getAccountById(savingsAccount.id);
      const activeAfterDelete = await getAccountsByUserId(user.id);
      results.push({
        name: 'deleteAccount (soft)',
        status:
          deletedAccount !== null &&
          deletedAccount.is_active === 0 &&
          activeAfterDelete.length === 2
            ? 'pass'
            : 'fail',
        detail: `is_active: ${deletedAccount?.is_active}, actifs restants: ${activeAfterDelete.length}`,
      });

      // Test 14: getActiveAccountCount
      const activeCount = await getActiveAccountCount(user.id);
      results.push({
        name: 'getActiveAccountCount',
        status: activeCount === 2 ? 'pass' : 'fail',
        detail: `Actifs: ${activeCount} (attendu: 2)`,
      });

      // Test 15: getPercentageAccountCount
      const pctCount = await getPercentageAccountCount(user.id);
      results.push({
        name: 'getPercentageAccountCount',
        status: pctCount === 2 ? 'pass' : 'fail',
        detail: `Comptes %: ${pctCount} (attendu: 2)`,
      });

      // Test 16: Valeurs par défaut (icon, color)
      const defaultAccount = await createAccount({
        user_id: user.id,
        name: 'Compte Default',
        type: 'unrelated',
      });
      results.push({
        name: 'Valeurs par défaut',
        status:
          defaultAccount.icon === 'wallet' &&
          defaultAccount.color === '#6366F1'
            ? 'pass'
            : 'fail',
        detail: `Icon: ${defaultAccount.icon}, Color: ${defaultAccount.color}`,
      });

      // Nettoyage complet
      await hardDeleteAccount(necAccount.id);
      await hardDeleteAccount(ffaAccount.id);
      await hardDeleteAccount(savingsAccount.id);
      await hardDeleteAccount(defaultAccount.id);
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
      <Text style={styles.subtitle}>Test AccountRepository</Text>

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
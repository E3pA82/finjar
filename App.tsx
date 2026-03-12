import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { getDatabase } from './src/database/connection';
import { runMigrations } from './src/database/migrations';
import { createUser, deleteUser } from './src/database/repositories/userRepository';
import { getAccountById } from './src/database/repositories/accountRepository';
import { getChildTransactions } from './src/database/repositories/transactionRepository';
import {
  createPercentageAccount,
  createUnrelatedAccount,
} from './src/services/accountService';
import {
  addIncome,
  addExpense,
  editTransaction,
  removeTransaction,
  getTransactionsWithFilters,
  getDashboardStats,
} from './src/services/transactionService';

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

      const user = await createUser('TestTrans', 'trans@test.com', 'hash');

      // Créer les comptes Harv Eker
      const nec = await createPercentageAccount(user.id, 'NEC', 55, undefined, 'home', '#6366F1');
      const ffa = await createPercentageAccount(user.id, 'FFA', 10, undefined, 'trending-up', '#EC4899');
      const edu = await createPercentageAccount(user.id, 'EDU', 10, undefined, 'school', '#10B981');
      const play = await createPercentageAccount(user.id, 'PLAY', 10, undefined, 'game-controller', '#3B82F6');
      const ltss = await createPercentageAccount(user.id, 'LTSS', 10, undefined, 'shield-checkmark', '#F59E0B');
      const give = await createPercentageAccount(user.id, 'GIVE', 5, undefined, 'heart', '#8B5CF6');
      const savings = await createUnrelatedAccount(user.id, 'Épargne', 'save', '#06B6D4');

      results.push({
        name: 'Setup',
        status: 'pass',
        detail: '6 comptes % + 1 libre créés',
      });

      const today = new Date().toISOString().split('T')[0];

      // Test 1: addIncome auto-alloué
      const { parent: incomeParent, children: incomeChildren } = await addIncome(
        user.id, 1000000, 'Salaire Janvier', today, true
      );
      results.push({
        name: 'addIncome auto-alloué',
        status:
          incomeParent.amount === 1000000 &&
          incomeParent.is_auto_allocated === 1 &&
          incomeChildren.length === 6
            ? 'pass'
            : 'fail',
        detail: `Parent: ${incomeParent.amount}, Enfants: ${incomeChildren.length}`,
      });

      // Test 2: Vérifier les montants auto-alloués
      const necAfter = await getAccountById(nec.id);
      const ffaAfter = await getAccountById(ffa.id);
      const giveAfter = await getAccountById(give.id);
      const necExpected = 550000; // 55%
      const ffaExpected = 100000; // 10%
      const giveExpected = 50000;  // 5%
      results.push({
        name: 'Montants auto-alloués',
        status:
          necAfter?.balance === necExpected &&
          ffaAfter?.balance === ffaExpected &&
          giveAfter?.balance === giveExpected
            ? 'pass'
            : 'fail',
        detail: `NEC: ${necAfter?.balance} (${necExpected}), FFA: ${ffaAfter?.balance} (${ffaExpected}), GIVE: ${giveAfter?.balance} (${giveExpected})`,
      });

      // Test 3: Total des soldes = montant du revenu
      const allAfter = await Promise.all([
        getAccountById(nec.id),
        getAccountById(ffa.id),
        getAccountById(edu.id),
        getAccountById(play.id),
        getAccountById(ltss.id),
        getAccountById(give.id),
      ]);
      const totalAllocated = allAfter.reduce((s, a) => s + (a?.balance ?? 0), 0);
      results.push({
        name: 'Total alloué = revenu',
        status: totalAllocated === 1000000 ? 'pass' : 'fail',
        detail: `Total: ${totalAllocated} (attendu: 1000000)`,
      });

      // Test 4: addIncome vers un compte spécifique
      const { parent: incomeSpecific } = await addIncome(
        user.id, 200000, 'Bonus', today, false, savings.id
      );
      const savingsAfter = await getAccountById(savings.id);
      results.push({
        name: 'addIncome compte spécifique',
        status:
          incomeSpecific.account_id === savings.id &&
          incomeSpecific.is_auto_allocated === 0 &&
          savingsAfter?.balance === 200000
            ? 'pass'
            : 'fail',
        detail: `Savings balance: ${savingsAfter?.balance}`,
      });

      // Test 5: addExpense
      const { transaction: expense1, warning: warn1 } = await addExpense(
        user.id, nec.id, 100000, 'Loyer', today
      );
      const necAfterExpense = await getAccountById(nec.id);
      results.push({
        name: 'addExpense',
        status:
          expense1.type === 'expense' &&
          expense1.amount === 100000 &&
          necAfterExpense?.balance === 450000 &&
          warn1 === null
            ? 'pass'
            : 'fail',
        detail: `NEC: ${necAfterExpense?.balance} (550000 - 100000 = 450000)`,
      });

      // Test 6: addExpense avec avertissement (dépassement)
      const { warning: warn2 } = await addExpense(
        user.id, give.id, 100000, 'Don important', today
      );
      const giveAfterOver = await getAccountById(give.id);
      results.push({
        name: 'addExpense (dépassement)',
        status:
          warn2 !== null &&
          warn2.includes('dépasse') &&
          giveAfterOver?.balance === -50000
            ? 'pass'
            : 'fail',
        detail: `Warning: "${warn2?.substring(0, 50)}...", GIVE balance: ${giveAfterOver?.balance}`,
      });

      // Test 7: editTransaction (simple)
      await editTransaction(expense1.id, { amount: 150000, reason: 'Loyer modifié' });
      const necAfterEdit = await getAccountById(nec.id);
      results.push({
        name: 'editTransaction (simple)',
        status: necAfterEdit?.balance === 400000 ? 'pass' : 'fail',
        detail: `NEC: ${necAfterEdit?.balance} (550000 - 150000 = 400000)`,
      });

      // Test 8: editTransaction auto-allouée (changer montant parent)
      await editTransaction(incomeParent.id, { amount: 2000000 });
      const necAfterEditAuto = await getAccountById(nec.id);
      const ffaAfterEditAuto = await getAccountById(ffa.id);
      // NEC devrait avoir : (2000000 * 55% = 1100000) - 150000 (dépense) = 950000
      // FFA devrait avoir : 2000000 * 10% = 200000
      results.push({
        name: 'editTransaction (auto-allouée)',
        status:
          necAfterEditAuto?.balance === 950000 &&
          ffaAfterEditAuto?.balance === 200000
            ? 'pass'
            : 'fail',
        detail: `NEC: ${necAfterEditAuto?.balance} (attendu: 950000), FFA: ${ffaAfterEditAuto?.balance} (attendu: 200000)`,
      });

      // Test 9: Interdire modification d'enfant auto-alloué
      const children = await getChildTransactions(incomeParent.id);
      let childEditError = '';
      try {
        await editTransaction(children[0].id, { amount: 999 });
      } catch (e: any) {
        childEditError = e.message;
      }
      results.push({
        name: 'Interdire edit enfant',
        status: childEditError.includes('auto-allocation') ? 'pass' : 'fail',
        detail: `Erreur: "${childEditError.substring(0, 50)}..."`,
      });

      // Test 10: Interdire suppression d'enfant
      let childDelError = '';
      try {
        await removeTransaction(children[0].id);
      } catch (e: any) {
        childDelError = e.message;
      }
      results.push({
        name: 'Interdire suppr enfant',
        status: childDelError.includes('auto-allocation') ? 'pass' : 'fail',
        detail: `Erreur: "${childDelError.substring(0, 50)}..."`,
      });

      // Test 11: removeTransaction (simple)
      const necBeforeDel = await getAccountById(nec.id);
      await removeTransaction(expense1.id);
      const necAfterDel = await getAccountById(nec.id);
      results.push({
        name: 'removeTransaction (simple)',
        status:
          necAfterDel?.balance === (necBeforeDel?.balance ?? 0) + 150000
            ? 'pass'
            : 'fail',
        detail: `NEC: ${necBeforeDel?.balance} → ${necAfterDel?.balance} (+150000 restauré)`,
      });

      // Test 12: removeTransaction auto-allouée (parent)
      await removeTransaction(incomeParent.id);
      const necAfterDelAuto = await getAccountById(nec.id);
      const ffaAfterDelAuto = await getAccountById(ffa.id);
      results.push({
        name: 'removeTransaction (auto-allouée)',
        status:
          necAfterDelAuto?.balance === 0 &&
          ffaAfterDelAuto?.balance === 0
            ? 'pass'
            : 'fail',
        detail: `NEC: ${necAfterDelAuto?.balance}, FFA: ${ffaAfterDelAuto?.balance} (attendu: 0, 0)`,
      });

      // Test 13: Enfants supprimés aussi
      const childrenAfterDel = await getChildTransactions(incomeParent.id);
      results.push({
        name: 'Enfants supprimés',
        status: childrenAfterDel.length === 0 ? 'pass' : 'fail',
        detail: `Enfants restants: ${childrenAfterDel.length}`,
      });

      // Ajouter des données pour les tests filtres et dashboard
      await addIncome(user.id, 500000, 'Salaire Fév', today, true);
      await addExpense(user.id, nec.id, 50000, 'Courses', today);
      await addIncome(user.id, 100000, 'Freelance', today, false, savings.id);

      // Test 14: getTransactionsWithFilters
      const { data: allTrans, total } = await getTransactionsWithFilters(user.id, {});
      results.push({
        name: 'getTransactionsWithFilters',
        status:
          allTrans.length >= 3 &&
          allTrans.every((t) => !t.parent_transaction_id)
            ? 'pass'
            : 'fail',
        detail: `${allTrans.length} transactions (sans enfants), total: ${total}`,
      });

      // Test 15: Filtre par type
      const { data: incomeFiltered } = await getTransactionsWithFilters(user.id, {
        type: 'income',
      });
      results.push({
        name: 'Filtre type=income',
        status: incomeFiltered.every((t) => t.type === 'income') ? 'pass' : 'fail',
        detail: `${incomeFiltered.length} revenus`,
      });

      // Test 16: Filtre par compte
      const { data: savingsFiltered } = await getTransactionsWithFilters(user.id, {
        accountId: savings.id,
      });
      results.push({
        name: 'Filtre par compte',
        status: savingsFiltered.length >= 1 ? 'pass' : 'fail',
        detail: `Savings: ${savingsFiltered.length} transaction(s)`,
      });

      // Test 17: getDashboardStats
      const stats = await getDashboardStats(user.id);
      results.push({
        name: 'getDashboardStats',
        status:
          stats.totalBalance > 0 &&
          stats.income30d > 0 &&
          stats.expense30d > 0 &&
          stats.accountBalances.length >= 7
            ? 'pass'
            : 'fail',
        detail: `Balance: ${stats.totalBalance}, In: ${stats.income30d}, Out: ${stats.expense30d}, Net: ${stats.netFlow}, Comptes: ${stats.accountBalances.length}`,
      });

      // Test 18: Net flow correct
      results.push({
        name: 'Net flow correct',
        status: stats.netFlow === stats.income30d - stats.expense30d ? 'pass' : 'fail',
        detail: `${stats.income30d} - ${stats.expense30d} = ${stats.netFlow}`,
      });

      // Nettoyage
      await db.runAsync('DELETE FROM transactions;');
      await db.runAsync('DELETE FROM accounts;');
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
      <Text style={styles.subtitle}>Test TransactionService</Text>

      {status === 'loading' ? (
        <ActivityIndicator color="#6366F1" size="large" />
      ) : (
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          <View style={styles.summary}>
            <Text style={[styles.summaryText, { color: failCount === 0 ? '#22C55E' : '#EF4444' }]}>
              ✓ {passCount} passés   ✗ {failCount} échoués
            </Text>
          </View>

          {tests.map((test, index) => (
            <View
              key={index}
              style={[styles.testRow, { borderLeftColor: test.status === 'pass' ? '#22C55E' : '#EF4444' }]}
            >
              <Text style={[styles.testIcon, { color: test.status === 'pass' ? '#22C55E' : '#EF4444' }]}>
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
  container: { flex: 1, backgroundColor: '#0F172A', paddingTop: 60, paddingHorizontal: 16 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#e94560', textAlign: 'center', marginBottom: 4 },
  subtitle: { fontSize: 16, color: '#94A3B8', textAlign: 'center', marginBottom: 20 },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
  summary: { backgroundColor: '#1E293B', borderRadius: 12, padding: 16, marginBottom: 16, alignItems: 'center', borderWidth: 1, borderColor: '#334155' },
  summaryText: { fontSize: 18, fontWeight: '600' },
  testRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1E293B', borderRadius: 10, padding: 12, marginBottom: 8, borderLeftWidth: 4 },
  testIcon: { fontSize: 20, marginRight: 12 },
  testInfo: { flex: 1 },
  testName: { color: '#F8FAFC', fontSize: 15, fontWeight: '600', marginBottom: 2 },
  testDetail: { color: '#94A3B8', fontSize: 12 },
});
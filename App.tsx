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
import { runMigrations, verifyTables } from './src/database/migrations';
import {
  createUser,
  getUserById,
  getUserByEmail,
  getUserByUsername,
  updateUser,
  updateCurrency,
  deleteUser,
} from './src/database/repositories/userRepository';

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
      await verifyTables(db);

      results.push({
        name: 'DB Init',
        status: 'pass',
        detail: 'Base de données initialisée',
      });

      // Nettoyer les données de test précédentes
      await db.runAsync("DELETE FROM transactions;");
      await db.runAsync("DELETE FROM accounts;");
      await db.runAsync("DELETE FROM settings;");
      await db.runAsync("DELETE FROM users;");

      // Test 1: Créer un utilisateur
      const user = await createUser('JohnDoe', 'john@test.com', 'hashedpw123');
      results.push({
        name: 'createUser',
        status: user && user.username === 'JohnDoe' ? 'pass' : 'fail',
        detail: `ID: ${user.id}, Username: ${user.username}`,
      });

      // Test 2: getUserById
      const foundById = await getUserById(user.id);
      results.push({
        name: 'getUserById',
        status: foundById && foundById.id === user.id ? 'pass' : 'fail',
        detail: foundById
          ? `Trouvé: ${foundById.username}`
          : 'Non trouvé',
      });

      // Test 3: getUserByEmail
      const foundByEmail = await getUserByEmail('john@test.com');
      results.push({
        name: 'getUserByEmail',
        status:
          foundByEmail && foundByEmail.email === 'john@test.com'
            ? 'pass'
            : 'fail',
        detail: foundByEmail
          ? `Trouvé: ${foundByEmail.email}`
          : 'Non trouvé',
      });

      // Test 4: getUserByEmail (case insensitive)
      const foundByEmailUpper = await getUserByEmail('JOHN@TEST.COM');
      results.push({
        name: 'getUserByEmail (case)',
        status: foundByEmailUpper !== null ? 'pass' : 'fail',
        detail: foundByEmailUpper
          ? `Trouvé: ${foundByEmailUpper.email}`
          : 'Non trouvé',
      });

      // Test 5: getUserByUsername
      const foundByUsername = await getUserByUsername('JohnDoe');
      results.push({
        name: 'getUserByUsername',
        status:
          foundByUsername && foundByUsername.username === 'JohnDoe'
            ? 'pass'
            : 'fail',
        detail: foundByUsername
          ? `Trouvé: ${foundByUsername.username}`
          : 'Non trouvé',
      });

      // Test 6: getUserByEmail (inexistant)
      const notFound = await getUserByEmail('nobody@test.com');
      results.push({
        name: 'getUserByEmail (404)',
        status: notFound === null ? 'pass' : 'fail',
        detail: notFound === null ? 'Correctement null' : 'Erreur: trouvé',
      });

      // Test 7: updateUser
      await updateUser(user.id, { username: 'JohnUpdated' });
      const updated = await getUserById(user.id);
      results.push({
        name: 'updateUser',
        status:
          updated && updated.username === 'JohnUpdated' ? 'pass' : 'fail',
        detail: updated
          ? `Username: ${updated.username}`
          : 'Non trouvé',
      });

      // Test 8: updateCurrency
      await updateCurrency(user.id, 'EUR');
      const currencyUpdated = await getUserById(user.id);
      results.push({
        name: 'updateCurrency',
        status:
          currencyUpdated && currencyUpdated.selected_currency === 'EUR'
            ? 'pass'
            : 'fail',
        detail: currencyUpdated
          ? `Devise: ${currencyUpdated.selected_currency}`
          : 'Non trouvé',
      });

      // Test 9: Devise par défaut MGA
      const user2 = await createUser('Jane', 'jane@test.com', 'hashedpw456');
      results.push({
        name: 'Default currency MGA',
        status:
          user2 && user2.selected_currency === 'MGA' ? 'pass' : 'fail',
        detail: `Devise: ${user2.selected_currency}`,
      });

      // Test 10: deleteUser
      await deleteUser(user2.id);
      const deleted = await getUserById(user2.id);
      results.push({
        name: 'deleteUser',
        status: deleted === null ? 'pass' : 'fail',
        detail:
          deleted === null ? 'Correctement supprimé' : 'Erreur: encore là',
      });

      // Nettoyer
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
      <Text style={styles.subtitle}>Test UserRepository</Text>

      {status === 'loading' ? (
        <ActivityIndicator color="#6366F1" size="large" />
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.summary}>
            <Text style={styles.summaryText}>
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
              <Text style={styles.testIcon}>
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
    color: '#F8FAFC',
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
    color: '#F8FAFC',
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
    fontSize: 13,
  },
});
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
import { deleteUser } from './src/database/repositories/userRepository';
import {
  hashPassword,
  verifyPassword,
  register,
  login,
  saveSession,
  getStoredSession,
  clearSession,
  updateProfile,
  changePassword,
  logout,
} from './src/services/authService';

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
      await clearSession();

      results.push({
        name: 'Setup',
        status: 'pass',
        detail: 'DB initialisée, données nettoyées',
      });

      // Test 1: hashPassword
      const hash = await hashPassword('mypassword');
      results.push({
        name: 'hashPassword',
        status: hash.includes(':') && hash.length > 60 ? 'pass' : 'fail',
        detail: `Hash: ${hash.substring(0, 40)}...`,
      });

      // Test 2: verifyPassword (correct)
      const isValid = await verifyPassword('mypassword', hash);
      results.push({
        name: 'verifyPassword (correct)',
        status: isValid === true ? 'pass' : 'fail',
        detail: `Résultat: ${isValid}`,
      });

      // Test 3: verifyPassword (incorrect)
      const isInvalid = await verifyPassword('wrongpassword', hash);
      results.push({
        name: 'verifyPassword (incorrect)',
        status: isInvalid === false ? 'pass' : 'fail',
        detail: `Résultat: ${isInvalid} (attendu: false)`,
      });

      // Test 4: Hash unique (salt différent)
      const hash2 = await hashPassword('mypassword');
      results.push({
        name: 'Hash unique (salt)',
        status: hash !== hash2 ? 'pass' : 'fail',
        detail: `Hash1 ≠ Hash2: ${hash !== hash2}`,
      });

      // Test 5: register
      const user = await register('TestAuth', 'auth@test.com', 'password123');
      results.push({
        name: 'register',
        status:
          user.username === 'TestAuth' &&
          user.email === 'auth@test.com' &&
          user.selected_currency === 'MGA'
            ? 'pass'
            : 'fail',
        detail: `${user.username} - ${user.email} - ${user.selected_currency}`,
      });

      // Test 6: register email dupliqué
      let dupError = '';
      try {
        await register('Other', 'auth@test.com', 'pass123');
      } catch (e: any) {
        dupError = e.message;
      }
      results.push({
        name: 'register (email dupliqué)',
        status: dupError === 'Cet email est déjà utilisé' ? 'pass' : 'fail',
        detail: `Erreur: "${dupError}"`,
      });

      // Test 7: register username dupliqué
      let dupNameError = '';
      try {
        await register('TestAuth', 'other@test.com', 'pass123');
      } catch (e: any) {
        dupNameError = e.message;
      }
      results.push({
        name: 'register (username dupliqué)',
        status: dupNameError === "Ce nom d'utilisateur est déjà pris" ? 'pass' : 'fail',
        detail: `Erreur: "${dupNameError}"`,
      });

      // Test 8: Session sauvegardée après register
      const session = await getStoredSession();
      results.push({
        name: 'Session après register',
        status: session !== null && session.id === user.id ? 'pass' : 'fail',
        detail: session ? `Session: ${session.username}` : 'Pas de session',
      });

      // Test 9: logout
      await logout();
      const noSession = await getStoredSession();
      results.push({
        name: 'logout',
        status: noSession === null ? 'pass' : 'fail',
        detail: `Session après logout: ${noSession}`,
      });

      // Test 10: login correct
      const loggedIn = await login('auth@test.com', 'password123');
      results.push({
        name: 'login (correct)',
        status: loggedIn.username === 'TestAuth' ? 'pass' : 'fail',
        detail: `Connecté: ${loggedIn.username}`,
      });

      // Test 11: Session après login
      const sessionAfterLogin = await getStoredSession();
      results.push({
        name: 'Session après login',
        status:
          sessionAfterLogin !== null && sessionAfterLogin.id === user.id
            ? 'pass'
            : 'fail',
        detail: sessionAfterLogin
          ? `Session: ${sessionAfterLogin.username}`
          : 'Pas de session',
      });

      // Test 12: login mauvais email
      let loginError1 = '';
      try {
        await login('wrong@test.com', 'password123');
      } catch (e: any) {
        loginError1 = e.message;
      }
      results.push({
        name: 'login (mauvais email)',
        status: loginError1 === 'Email ou mot de passe incorrect' ? 'pass' : 'fail',
        detail: `Erreur: "${loginError1}"`,
      });

      // Test 13: login mauvais mdp
      let loginError2 = '';
      try {
        await login('auth@test.com', 'wrongpassword');
      } catch (e: any) {
        loginError2 = e.message;
      }
      results.push({
        name: 'login (mauvais mdp)',
        status: loginError2 === 'Email ou mot de passe incorrect' ? 'pass' : 'fail',
        detail: `Erreur: "${loginError2}"`,
      });

      // Test 14: updateProfile
      const updated = await updateProfile(user.id, {
        username: 'TestAuthUpdated',
      });
      results.push({
        name: 'updateProfile',
        status: updated.username === 'TestAuthUpdated' ? 'pass' : 'fail',
        detail: `Username: ${updated.username}`,
      });

      // Test 15: changePassword
      await changePassword(user.id, 'password123', 'newpassword456');
      const loginNew = await login('auth@test.com', 'newpassword456');
      results.push({
        name: 'changePassword',
        status: loginNew.username === 'TestAuthUpdated' ? 'pass' : 'fail',
        detail: `Login avec nouveau mdp: ${loginNew.username}`,
      });

      // Test 16: changePassword mauvais ancien mdp
      let changePwError = '';
      try {
        await changePassword(user.id, 'wrongold', 'whatever');
      } catch (e: any) {
        changePwError = e.message;
      }
      results.push({
        name: 'changePassword (mauvais ancien)',
        status: changePwError === 'Mot de passe actuel incorrect' ? 'pass' : 'fail',
        detail: `Erreur: "${changePwError}"`,
      });

      // Test 17: register avec devise custom
      const user2 = await register('EuroUser', 'euro@test.com', 'pass123', 'EUR');
      results.push({
        name: 'register (devise EUR)',
        status: user2.selected_currency === 'EUR' ? 'pass' : 'fail',
        detail: `Devise: ${user2.selected_currency}`,
      });

      // Nettoyage
      await logout();
      await deleteUser(user.id);
      await deleteUser(user2.id);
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
      <Text style={styles.subtitle}>Test AuthService</Text>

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
                  {
                    color:
                      test.status === 'pass' ? '#22C55E' : '#EF4444',
                  },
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
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
  summary: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  summaryText: { fontSize: 18, fontWeight: '600' },
  testRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 4,
  },
  testIcon: { fontSize: 20, marginRight: 12 },
  testInfo: { flex: 1 },
  testName: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  testDetail: { color: '#94A3B8', fontSize: 12 },
});
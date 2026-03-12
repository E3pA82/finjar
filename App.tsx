import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { DataProvider, useData } from './src/context/DataContext';
import { CurrencyProvider, useCurrency } from './src/context/CurrencyContext';

function AppContent() {
  const {
    user,
    isLoading: authLoading,
    isAuthenticated,
    login,
    register,
    logout,
  } = useAuth();
  const {
    accounts,
    percentageAccounts,
    unrelatedAccounts,
    accountSummary,
    recentTransactions,
    dashboardStats,
    isLoading: dataLoading,
    refreshAll,
  } = useData();
  const { formatAmount } = useCurrency();

  const [step, setStep] = useState<'loading' | 'auth' | 'data'>('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading) {
      setStep(isAuthenticated ? 'data' : 'auth');
    }
  }, [authLoading, isAuthenticated]);

  async function handleRegister() {
    try {
      setError('');
      await register('DemoUser', 'demo@finjar.com', 'password123', 'MGA', true);
    } catch (e: any) {
      // Si l'utilisateur existe déjà, se connecter
      try {
        await login('demo@finjar.com', 'password123');
      } catch (e2: any) {
        setError(e2.message);
      }
    }
  }

  async function handleLogout() {
    await logout();
  }

  if (authLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#6366F1" size="large" />
        <Text style={styles.loadingText}>Initialisation...</Text>
      </View>
    );
  }

  if (!isAuthenticated) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>FinJar</Text>
        <Text style={styles.subtitle}>Test Contextes</Text>

        <TouchableOpacity style={styles.button} onPress={handleRegister}>
          <Text style={styles.buttonText}>S'inscrire / Se connecter (Demo)</Text>
        </TouchableOpacity>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <Text style={styles.title}>FinJar</Text>
        <Text style={styles.welcomeText}>Bonjour, {user?.username} !</Text>
      </View>

      {dataLoading ? (
        <ActivityIndicator color="#6366F1" size="large" style={{ marginTop: 40 }} />
      ) : (
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          {/* Dashboard Stats */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Dashboard</Text>
            <Text style={styles.statAmount}>
              {formatAmount(dashboardStats?.totalBalance ?? 0)}
            </Text>
            <Text style={styles.statLabel}>Solde total</Text>

            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={[styles.statValue, { color: '#22C55E' }]}>
                  {formatAmount(dashboardStats?.income30d ?? 0)}
                </Text>
                <Text style={styles.statLabel}>Entrées 30j</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={[styles.statValue, { color: '#EF4444' }]}>
                  {formatAmount(dashboardStats?.expense30d ?? 0)}
                </Text>
                <Text style={styles.statLabel}>Sorties 30j</Text>
              </View>
            </View>
          </View>

          {/* Comptes */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              Comptes ({accounts.length})
            </Text>
            <Text style={styles.statLabel}>
              {percentageAccounts.length} à pourcentage · {unrelatedAccounts.length} libres
            </Text>
            <Text style={styles.statLabel}>
              Total %: {accountSummary?.totalPercentage ?? 0}%
            </Text>

            {percentageAccounts.map((acc) => (
              <View key={acc.id} style={styles.accountRow}>
                <View style={[styles.dot, { backgroundColor: acc.color }]} />
                <Text style={styles.accountName}>{acc.name}</Text>
                <Text style={styles.accountPct}>{acc.percentage}%</Text>
                <Text style={styles.accountBalance}>
                  {formatAmount(acc.balance)}
                </Text>
              </View>
            ))}
          </View>

          {/* Transactions récentes */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              Transactions récentes ({recentTransactions.length})
            </Text>

            {recentTransactions.length === 0 ? (
              <Text style={styles.emptyText}>Aucune transaction</Text>
            ) : (
              recentTransactions.map((t) => (
                <View key={t.id} style={styles.transRow}>
                  <Text
                    style={[
                      styles.transType,
                      { color: t.type === 'income' ? '#22C55E' : '#EF4444' },
                    ]}
                  >
                    {t.type === 'income' ? '↑' : '↓'}
                  </Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.transReason}>{t.reason}</Text>
                    <Text style={styles.transAccount}>{t.account_name}</Text>
                  </View>
                  <Text
                    style={[
                      styles.transAmount,
                      { color: t.type === 'income' ? '#22C55E' : '#EF4444' },
                    ]}
                  >
                    {t.type === 'income' ? '+' : '-'}
                    {formatAmount(t.amount)}
                  </Text>
                </View>
              ))
            )}
          </View>

          {/* Tests résumé */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Vérifications</Text>

            <TestLine
              name="Auth fonctionnel"
              pass={isAuthenticated && user !== null}
            />
            <TestLine
              name="User chargé"
              pass={user?.username === 'DemoUser'}
            />
            <TestLine
              name="Comptes Harv Eker créés"
              pass={percentageAccounts.length === 6}
            />
            <TestLine
              name="Total % = 100"
              pass={accountSummary?.totalPercentage === 100}
            />
            <TestLine
              name="Dashboard stats chargés"
              pass={dashboardStats !== null}
            />
            <TestLine
              name="Devise MGA"
              pass={user?.selected_currency === 'MGA'}
            />
          </View>

          {/* Bouton déconnexion */}
          <TouchableOpacity
            style={[styles.button, { backgroundColor: '#EF4444', marginTop: 8 }]}
            onPress={handleLogout}
          >
            <Text style={styles.buttonText}>Se déconnecter</Text>
          </TouchableOpacity>

          {/* Bouton refresh */}
          <TouchableOpacity
            style={[styles.button, { backgroundColor: '#334155', marginTop: 8 }]}
            onPress={refreshAll}
          >
            <Text style={styles.buttonText}>Rafraîchir les données</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </View>
  );
}

function TestLine({ name, pass }: { name: string; pass: boolean }) {
  return (
    <View style={styles.testLine}>
      <Text style={{ color: pass ? '#22C55E' : '#EF4444', fontSize: 16, marginRight: 8 }}>
        {pass ? '✓' : '✗'}
      </Text>
      <Text style={{ color: '#F8FAFC', fontSize: 14 }}>{name}</Text>
    </View>
  );
}

export default function App(): JSX.Element {
  return (
    <AuthProvider>
      <CurrencyProvider>
        <DataProvider>
          <AppContent />
        </DataProvider>
      </CurrencyProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    paddingTop: 60,
  },
  header: {
    paddingHorizontal: 16,
    marginBottom: 16,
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
    marginBottom: 24,
  },
  welcomeText: {
    fontSize: 16,
    color: '#94A3B8',
    textAlign: 'center',
  },
  loadingText: {
    color: '#94A3B8',
    marginTop: 12,
    fontSize: 16,
  },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 40 },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 12,
  },
  statAmount: {
    fontSize: 32,
    fontWeight: '700',
    color: '#F8FAFC',
    textAlign: 'center',
    marginBottom: 4,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 12,
  },
  statBox: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '600',
  },
  statLabel: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  accountName: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 14,
  },
  accountPct: {
    color: '#94A3B8',
    fontSize: 13,
    marginRight: 12,
  },
  accountBalance: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '600',
  },
  transRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  transType: {
    fontSize: 20,
    marginRight: 10,
    fontWeight: '700',
  },
  transReason: {
    color: '#F8FAFC',
    fontSize: 14,
  },
  transAccount: {
    color: '#64748B',
    fontSize: 12,
  },
  transAmount: {
    fontSize: 14,
    fontWeight: '600',
  },
  emptyText: {
    color: '#64748B',
    textAlign: 'center',
    paddingVertical: 16,
  },
  testLine: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  button: {
    backgroundColor: '#6366F1',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  errorText: {
    color: '#EF4444',
    marginTop: 12,
    textAlign: 'center',
  },
});
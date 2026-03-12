import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { getDatabase } from './src/database/connection';
import { runMigrations, verifyTables } from './src/database/migrations';

export default function App(): JSX.Element {
  const [dbStatus, setDbStatus] = useState<'loading' | 'success' | 'error'>(
    'loading'
  );
  const [tables, setTables] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    initDatabase();
  }, []);

  async function initDatabase() {
    try {
      const db = await getDatabase();
      await runMigrations(db);
      await verifyTables(db);

      // Récupérer la liste des tables pour affichage
      const result = await db.getAllAsync<{ name: string }>(
        `SELECT name FROM sqlite_master 
         WHERE type='table' 
         AND name NOT LIKE 'sqlite_%'
         ORDER BY name;`
      );

      setTables(result.map((r) => r.name));
      setDbStatus('success');
    } catch (error) {
      console.error('[DB] Init failed:', error);
      setErrorMsg(String(error));
      setDbStatus('error');
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>FinJar</Text>
      <Text style={styles.subtitle}>Gestion Financière</Text>

      <View style={styles.statusCard}>
        {dbStatus === 'loading' && (
          <>
            <ActivityIndicator color="#6366F1" size="large" />
            <Text style={styles.statusText}>
              Initialisation de la base de données...
            </Text>
          </>
        )}

        {dbStatus === 'success' && (
          <>
            <Text style={styles.successIcon}>✓</Text>
            <Text style={styles.successText}>
              Base de données initialisée
            </Text>
            <Text style={styles.tableTitle}>Tables créées :</Text>
            {tables.map((table) => (
              <Text key={table} style={styles.tableItem}>
                • {table}
              </Text>
            ))}
          </>
        )}

        {dbStatus === 'error' && (
          <>
            <Text style={styles.errorIcon}>✗</Text>
            <Text style={styles.errorText}>Erreur : {errorMsg}</Text>
          </>
        )}
      </View>

      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#e94560',
    marginBottom: 8,
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 20,
    color: '#eaeaea',
    marginBottom: 32,
  },
  statusCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  statusText: {
    color: '#94A3B8',
    fontSize: 16,
    marginTop: 12,
  },
  successIcon: {
    fontSize: 48,
    color: '#22C55E',
    marginBottom: 8,
  },
  successText: {
    color: '#22C55E',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  tableTitle: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    alignSelf: 'flex-start',
  },
  tableItem: {
    color: '#94A3B8',
    fontSize: 14,
    alignSelf: 'flex-start',
    marginBottom: 4,
    paddingLeft: 8,
  },
  errorIcon: {
    fontSize: 48,
    color: '#EF4444',
    marginBottom: 8,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 14,
    textAlign: 'center',
  },
});
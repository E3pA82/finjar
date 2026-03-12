import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { CurrencyProvider, useCurrency } from './src/context/CurrencyContext';
import {
  getAllCurrencies,
  getCurrencyByCode,
  getDefaultCurrency,
  formatAmount,
  searchCurrencies,
} from './src/services/currencyService';

function CurrencyTests() {
  const { currency, setCurrency, formatAmount: ctxFormat } = useCurrency();

  interface TestResult {
    name: string;
    status: 'pass' | 'fail';
    detail: string;
  }

  const [tests, setTests] = useState<TestResult[]>([]);
  const [selectedDemo, setSelectedDemo] = useState<string>('MGA');

  useEffect(() => {
    runTests();
  }, []);

  function runTests() {
    const results: TestResult[] = [];

    // Test 1: getAllCurrencies
    const all = getAllCurrencies();
    results.push({
      name: 'getAllCurrencies',
      status: all.length >= 14 ? 'pass' : 'fail',
      detail: `${all.length} devises chargées`,
    });

    // Test 2: MGA en premier
    results.push({
      name: 'MGA en premier',
      status: all[0].code === 'MGA' ? 'pass' : 'fail',
      detail: `Première: ${all[0].code} (${all[0].name})`,
    });

    // Test 3: getDefaultCurrency
    const def = getDefaultCurrency();
    results.push({
      name: 'getDefaultCurrency',
      status: def.code === 'MGA' && def.symbol === 'Ar' ? 'pass' : 'fail',
      detail: `${def.code} - ${def.symbol} - ${def.name}`,
    });

    // Test 4: getCurrencyByCode
    const eur = getCurrencyByCode('EUR');
    results.push({
      name: 'getCurrencyByCode EUR',
      status: eur.code === 'EUR' && eur.symbol === '€' ? 'pass' : 'fail',
      detail: `${eur.code} - ${eur.symbol} - ${eur.name}`,
    });

    // Test 5: getCurrencyByCode case insensitive
    const usd = getCurrencyByCode('usd');
    results.push({
      name: 'getCurrencyByCode (case)',
      status: usd.code === 'USD' ? 'pass' : 'fail',
      detail: `"usd" → ${usd.code}`,
    });

    // Test 6: getCurrencyByCode fallback
    const unknown = getCurrencyByCode('FAKE');
    results.push({
      name: 'getCurrencyByCode (fallback)',
      status: unknown.code === 'MGA' ? 'pass' : 'fail',
      detail: `"FAKE" → ${unknown.code} (fallback MGA)`,
    });

    // Test 7: formatAmount MGA
    const fmtMga = formatAmount(1500000, 'MGA');
    results.push({
      name: 'formatAmount MGA',
      status: fmtMga === '1 500 000 Ar' ? 'pass' : 'fail',
      detail: `${fmtMga}`,
    });

    // Test 8: formatAmount EUR
    const fmtEur = formatAmount(2500, 'EUR');
    results.push({
      name: 'formatAmount EUR',
      status: fmtEur === '2 500 €' ? 'pass' : 'fail',
      detail: `${fmtEur}`,
    });

    // Test 9: formatAmount USD
    const fmtUsd = formatAmount(1234, 'USD');
    results.push({
      name: 'formatAmount USD',
      status: fmtUsd === '$1 234' ? 'pass' : 'fail',
      detail: `${fmtUsd}`,
    });

    // Test 10: formatAmount négatif
    const fmtNeg = formatAmount(-75000, 'MGA');
    results.push({
      name: 'formatAmount négatif',
      status: fmtNeg === '-75 000 Ar' ? 'pass' : 'fail',
      detail: `${fmtNeg}`,
    });

    // Test 11: formatAmount GBP
    const fmtGbp = formatAmount(999, 'GBP');
    results.push({
      name: 'formatAmount GBP',
      status: fmtGbp === '£999' ? 'pass' : 'fail',
      detail: `${fmtGbp}`,
    });

    // Test 12: formatAmount XOF
    const fmtXof = formatAmount(50000, 'XOF');
    results.push({
      name: 'formatAmount XOF',
      status: fmtXof === '50 000 FCFA' ? 'pass' : 'fail',
      detail: `${fmtXof}`,
    });

    // Test 13: searchCurrencies
    const searchFranc = searchCurrencies('franc');
    results.push({
      name: 'searchCurrencies "franc"',
      status: searchFranc.length >= 3 ? 'pass' : 'fail',
      detail: `${searchFranc.length} résultats: ${searchFranc.map((c) => c.code).join(', ')}`,
    });

    // Test 14: searchCurrencies vide
    const searchEmpty = searchCurrencies('');
    results.push({
      name: 'searchCurrencies vide',
      status: searchEmpty.length === getAllCurrencies().length ? 'pass' : 'fail',
      detail: `${searchEmpty.length} résultats (toutes)`,
    });

    // Test 15: Context currency
    results.push({
      name: 'Context currency',
      status: currency.code === 'MGA' ? 'pass' : 'fail',
      detail: `Context: ${currency.code} - ${currency.symbol}`,
    });

    // Test 16: Context formatAmount
    const ctxFmt = ctxFormat(300000);
    results.push({
      name: 'Context formatAmount',
      status: ctxFmt === '300 000 Ar' ? 'pass' : 'fail',
      detail: `${ctxFmt}`,
    });

    setTests(results);
  }

  const demoCurrencies = ['MGA', 'EUR', 'USD', 'GBP', 'XOF'];
  const demoAmount = 1500000;

  const passCount = tests.filter((t) => t.status === 'pass').length;
  const failCount = tests.filter((t) => t.status === 'fail').length;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Text style={styles.title}>FinJar</Text>
      <Text style={styles.subtitle}>Test Service de Devises</Text>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Demo formatage */}
        <View style={styles.demoCard}>
          <Text style={styles.demoTitle}>Demo formatage — {demoAmount}</Text>
          <View style={styles.demoRow}>
            {demoCurrencies.map((code) => (
              <TouchableOpacity
                key={code}
                style={[
                  styles.demoPill,
                  selectedDemo === code && styles.demoPillActive,
                ]}
                onPress={() => {
                  setSelectedDemo(code);
                  setCurrency(getCurrencyByCode(code));
                }}
              >
                <Text
                  style={[
                    styles.demoPillText,
                    selectedDemo === code && styles.demoPillTextActive,
                  ]}
                >
                  {code}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.demoAmount}>
            {formatAmount(demoAmount, selectedDemo)}
          </Text>
          <Text style={styles.demoContext}>
            Context: {ctxFormat(demoAmount)}
          </Text>
        </View>

        {/* Tests */}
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
              { borderLeftColor: test.status === 'pass' ? '#22C55E' : '#EF4444' },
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
    </View>
  );
}

export default function App(): JSX.Element {
  return (
    <CurrencyProvider>
      <CurrencyTests />
    </CurrencyProvider>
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
  demoCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  demoTitle: {
    color: '#94A3B8',
    fontSize: 14,
    marginBottom: 12,
  },
  demoRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  demoPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#334155',
  },
  demoPillActive: {
    backgroundColor: '#6366F1',
  },
  demoPillText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '600',
  },
  demoPillTextActive: {
    color: '#FFFFFF',
  },
  demoAmount: {
    color: '#F8FAFC',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
  },
  demoContext: {
    color: '#64748B',
    fontSize: 14,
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
  testInfo: { flex: 1 },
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
import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { formatCurrency, formatDate, formatPercentage, truncateText, getDateRangeForPeriod } from './src/utils/formatters';
import {
  isValidEmail,
  isValidPassword,
  isValidPercentage,
  isValidAmount,
  validateAccountForm,
  validateTransactionForm,
  validateLoginForm,
  validateRegisterForm,
} from './src/utils/validators';
import { CURRENCIES } from './src/utils/currencies';
import { HARV_EKER_DEFAULTS, ACCOUNT_ICONS, ACCOUNT_COLORS } from './src/utils/constants';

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

  function runTests() {
    const results: TestResult[] = [];

    // --- FORMATTERS ---

    // Test 1: formatCurrency MGA
    const mga = formatCurrency(1500000, 'MGA');
    results.push({
      name: 'formatCurrency MGA',
      status: mga === '1 500 000 Ar' ? 'pass' : 'fail',
      detail: `"${mga}" (attendu: "1 500 000 Ar")`,
    });

    // Test 2: formatCurrency EUR
    const eur = formatCurrency(2500, 'EUR');
    results.push({
      name: 'formatCurrency EUR',
      status: eur === '2 500 €' ? 'pass' : 'fail',
      detail: `"${eur}" (attendu: "2 500 €")`,
    });

    // Test 3: formatCurrency USD
    const usd = formatCurrency(1234, 'USD');
    results.push({
      name: 'formatCurrency USD',
      status: usd === '$1 234' ? 'pass' : 'fail',
      detail: `"${usd}" (attendu: "$1 234")`,
    });

    // Test 4: formatCurrency négatif
    const neg = formatCurrency(-50000, 'MGA');
    results.push({
      name: 'formatCurrency négatif',
      status: neg === '-50 000 Ar' ? 'pass' : 'fail',
      detail: `"${neg}" (attendu: "-50 000 Ar")`,
    });

    // Test 5: formatDate medium
    const dateMed = formatDate('2025-01-15', 'medium');
    results.push({
      name: 'formatDate medium',
      status: dateMed === '15 Janvier 2025' ? 'pass' : 'fail',
      detail: `"${dateMed}" (attendu: "15 Janvier 2025")`,
    });

    // Test 6: formatDate short
    const dateShort = formatDate('2025-01-15', 'short');
    results.push({
      name: 'formatDate short',
      status: dateShort === '15/01/2025' ? 'pass' : 'fail',
      detail: `"${dateShort}" (attendu: "15/01/2025")`,
    });

    // Test 7: formatDate relative (aujourd'hui)
    const today = new Date().toISOString().split('T')[0];
    const dateRel = formatDate(today, 'relative');
    results.push({
      name: 'formatDate relative',
      status: dateRel === "Aujourd'hui" ? 'pass' : 'fail',
      detail: `"${dateRel}" (attendu: "Aujourd'hui")`,
    });

    // Test 8: formatPercentage
    const pct1 = formatPercentage(55);
    const pct2 = formatPercentage(10.5);
    results.push({
      name: 'formatPercentage',
      status: pct1 === '55%' && pct2 === '10.5%' ? 'pass' : 'fail',
      detail: `"${pct1}", "${pct2}"`,
    });

    // Test 9: truncateText
    const trunc = truncateText('Ceci est un texte très long pour tester', 20);
    results.push({
      name: 'truncateText',
      status: trunc.length <= 20 && trunc.endsWith('...') ? 'pass' : 'fail',
      detail: `"${trunc}" (max 20)`,
    });

    // Test 10: getDateRangeForPeriod
    const range = getDateRangeForPeriod('30d');
    results.push({
      name: 'getDateRangeForPeriod',
      status: range.startDate < range.endDate ? 'pass' : 'fail',
      detail: `${range.startDate} → ${range.endDate}`,
    });

    // --- VALIDATORS ---

    // Test 11: isValidEmail
    results.push({
      name: 'isValidEmail',
      status:
        isValidEmail('test@mail.com') === true &&
        isValidEmail('invalid') === false &&
        isValidEmail('') === false
          ? 'pass'
          : 'fail',
      detail: 'test@mail.com=true, invalid=false, ""=false',
    });

    // Test 12: isValidPassword
    results.push({
      name: 'isValidPassword',
      status:
        isValidPassword('123456') === true &&
        isValidPassword('12345') === false &&
        isValidPassword('') === false
          ? 'pass'
          : 'fail',
      detail: '123456=true, 12345=false, ""=false',
    });

    // Test 13: isValidPercentage
    results.push({
      name: 'isValidPercentage',
      status:
        isValidPercentage(55) === true &&
        isValidPercentage(0) === false &&
        isValidPercentage(101) === false
          ? 'pass'
          : 'fail',
      detail: '55=true, 0=false, 101=false',
    });

    // Test 14: isValidAmount
    results.push({
      name: 'isValidAmount',
      status:
        isValidAmount(100) === true &&
        isValidAmount(0) === false &&
        isValidAmount(-5) === false
          ? 'pass'
          : 'fail',
      detail: '100=true, 0=false, -5=false',
    });

    // Test 15: validateAccountForm valid
    const accValid = validateAccountForm({
      name: 'NEC',
      type: 'percentage',
      percentage: 55,
    });
    results.push({
      name: 'validateAccountForm (valid)',
      status: accValid.valid === true ? 'pass' : 'fail',
      detail: `valid: ${accValid.valid}, errors: ${Object.keys(accValid.errors).length}`,
    });

    // Test 16: validateAccountForm invalid
    const accInvalid = validateAccountForm({
      name: '',
      type: 'percentage',
      percentage: 0,
    });
    results.push({
      name: 'validateAccountForm (invalid)',
      status:
        accInvalid.valid === false &&
        accInvalid.errors.name !== undefined &&
        accInvalid.errors.percentage !== undefined
          ? 'pass'
          : 'fail',
      detail: `Erreurs: ${Object.keys(accInvalid.errors).join(', ')}`,
    });

    // Test 17: validateTransactionForm valid
    const transValid = validateTransactionForm({
      type: 'income',
      amount: 500000,
      reason: 'Salaire',
      date: '2025-01-15',
      accountId: 'some-id',
    });
    results.push({
      name: 'validateTransactionForm (valid)',
      status: transValid.valid === true ? 'pass' : 'fail',
      detail: `valid: ${transValid.valid}`,
    });

    // Test 18: validateTransactionForm invalid
    const transInvalid = validateTransactionForm({
      type: 'income',
      amount: 0,
      reason: '',
      date: '',
    });
    results.push({
      name: 'validateTransactionForm (invalid)',
      status:
        transInvalid.valid === false &&
        transInvalid.errors.amount !== undefined &&
        transInvalid.errors.reason !== undefined
          ? 'pass'
          : 'fail',
      detail: `Erreurs: ${Object.keys(transInvalid.errors).join(', ')}`,
    });

    // Test 19: validateRegisterForm
    const regValid = validateRegisterForm({
      username: 'John',
      email: 'john@test.com',
      password: '123456',
      confirmPassword: '123456',
    });
    const regInvalid = validateRegisterForm({
      username: 'J',
      email: 'bad',
      password: '123',
      confirmPassword: '456',
    });
    results.push({
      name: 'validateRegisterForm',
      status:
        regValid.valid === true &&
        regInvalid.valid === false &&
        Object.keys(regInvalid.errors).length === 4
          ? 'pass'
          : 'fail',
      detail: `valid OK, invalid errors: ${Object.keys(regInvalid.errors).join(', ')}`,
    });

    // --- CONSTANTS ---

    // Test 20: Constants chargées
    results.push({
      name: 'Constants',
      status:
        HARV_EKER_DEFAULTS.length === 6 &&
        ACCOUNT_ICONS.length >= 20 &&
        ACCOUNT_COLORS.length >= 10 &&
        CURRENCIES.length >= 14
          ? 'pass'
          : 'fail',
      detail: `Eker: ${HARV_EKER_DEFAULTS.length}, Icons: ${ACCOUNT_ICONS.length}, Colors: ${ACCOUNT_COLORS.length}, Devises: ${CURRENCIES.length}`,
    });

    // Test 21: Harv Eker total = 100%
    const totalPct = HARV_EKER_DEFAULTS.reduce((s, a) => s + a.percentage, 0);
    results.push({
      name: 'Harv Eker total = 100%',
      status: totalPct === 100 ? 'pass' : 'fail',
      detail: `Total: ${totalPct}%`,
    });

    // Test 22: MGA en premier dans les devises
    results.push({
      name: 'MGA première devise',
      status: CURRENCIES[0].code === 'MGA' ? 'pass' : 'fail',
      detail: `Première devise: ${CURRENCIES[0].code} ${CURRENCIES[0].symbol}`,
    });

    setTests(results);
    setStatus('done');
  }

  const passCount = tests.filter((t) => t.status === 'pass').length;
  const failCount = tests.filter((t) => t.status === 'fail').length;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Text style={styles.title}>FinJar</Text>
      <Text style={styles.subtitle}>Test Utilitaires & Constantes</Text>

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
              style={[
                styles.testRow,
                { borderLeftColor: test.status === 'pass' ? '#22C55E' : '#EF4444' },
              ]}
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
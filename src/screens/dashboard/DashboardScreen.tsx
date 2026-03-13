import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { useAuth } from '../../context/AuthContext';
import { useDashboard } from '../../hooks/useDashboard';
import { useTransactions } from '../../hooks/useTransactions';
import { useAccounts } from '../../hooks/useAccounts';
import { useCurrency } from '../../context/CurrencyContext';
import { getDateRangeForPeriod } from '../../utils/formatters';
import {
  getTotalIncome,
  getTotalExpense,
} from '../../database/repositories/transactionRepository';
import {
  BalanceCard,
  FlowSummaryCard,
  CashflowChart,
  BalancePieChart,
  RecentTransactionsList,
} from '../../components/dashboard';
import s from './DashboardScreen.styles';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Period = '7d' | '30d' | '90d';

export default function DashboardScreen() {
  const navigation = useNavigation<Nav>();
  const { user } = useAuth();
  const { stats, isLoading: dashLoading, refreshAll } = useDashboard();
  const { recentTransactions, remove } = useTransactions();
  const { accounts } = useAccounts();
  const { formatAmount } = useCurrency();

  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod] = useState<Period>('30d');
  const [flowIncome, setFlowIncome] = useState(0);
  const [flowExpense, setFlowExpense] = useState(0);

  // Chart data
  const [chartLabels, setChartLabels] = useState<string[]>([]);
  const [chartIncome, setChartIncome] = useState<number[]>([]);
  const [chartExpense, setChartExpense] = useState<number[]>([]);

  // Delete modal
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadFlowData = useCallback(async () => {
    if (!user) return;

    const { startDate, endDate } = getDateRangeForPeriod(period);
    const income = await getTotalIncome(user.id, startDate, endDate);
    const expense = await getTotalExpense(user.id, startDate, endDate);
    setFlowIncome(income);
    setFlowExpense(expense);

    // Build chart data — split period into segments
    buildChartData(period);
  }, [user, period]);

  useEffect(() => {
    loadFlowData();
  }, [loadFlowData]);

  async function buildChartData(p: Period) {
    if (!user) return;

    const now = new Date();
    const labels: string[] = [];
    const incomeData: number[] = [];
    const expenseData: number[] = [];

    let segments = 4;
    let daysPerSegment = 7;

    if (p === '7d') {
      segments = 7;
      daysPerSegment = 1;
    } else if (p === '30d') {
      segments = 4;
      daysPerSegment = 7;
    } else {
      segments = 6;
      daysPerSegment = 15;
    }

    for (let i = segments - 1; i >= 0; i--) {
      const segEnd = new Date(now);
      segEnd.setDate(segEnd.getDate() - i * daysPerSegment);
      const segStart = new Date(segEnd);
      segStart.setDate(segStart.getDate() - daysPerSegment + 1);

      const startStr = segStart.toISOString().split('T')[0];
      const endStr = segEnd.toISOString().split('T')[0];

      const inc = await getTotalIncome(user.id, startStr, endStr);
      const exp = await getTotalExpense(user.id, startStr, endStr);

      if (p === '7d') {
        const dayNames = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
        labels.push(dayNames[segEnd.getDay()]);
      } else {
        labels.push(`${segStart.getDate()}/${segStart.getMonth() + 1}`);
      }

      incomeData.push(inc);
      expenseData.push(exp);
    }

    setChartLabels(labels);
    setChartIncome(incomeData);
    setChartExpense(expenseData);
  }

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshAll();
    await loadFlowData();
    setRefreshing(false);
  }, [refreshAll, loadFlowData]);

  function handlePeriodChange(p: Period) {
    setPeriod(p);
  }

  function handleDeleteRequest(id: string) {
    setDeleteId(id);
  }

  async function handleConfirmDelete() {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await remove(deleteId);
      await loadFlowData();
    } catch (error) {
      console.error('[Dashboard] Delete failed:', error);
    } finally {
      setDeleting(false);
      setDeleteId(null);
    }
  }

  const initials = user?.username
    ? user.username.substring(0, 2).toUpperCase()
    : '?';

  const totalBalance = stats?.totalBalance ?? 0;
  const accountBalances = stats?.accountBalances ?? [];
  const hasData = recentTransactions.length > 0 || totalBalance !== 0;

  if (dashLoading && !refreshing && recentTransactions.length === 0) {
    return (
      <View style={s.centered}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  return (
    <View style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <View style={s.headerLeft}>
          <Text style={s.greeting}>Bonjour,</Text>
          <Text style={s.username}>{user?.username ?? 'Utilisateur'}</Text>
        </View>
        <TouchableOpacity
          style={s.avatarBtn}
          onPress={() => navigation.navigate('MainTabs', { screen: 'ProfileTab' } as any)}
        >
          <Text style={s.avatarText}>{initials}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#6366F1"
            colors={['#6366F1']}
            progressBackgroundColor="#1E293B"
          />
        }
      >
        {!hasData ? (
          /* État vide — bienvenue */
          <View style={s.welcomeCard}>
            <View style={s.welcomeIconCircle}>
              <Ionicons name="sparkles" size={32} color="#6366F1" />
            </View>
            <Text style={s.welcomeTitle}>Bienvenue sur FinJar !</Text>
            <Text style={s.welcomeDesc}>
              Commencez par ajouter une transaction pour voir votre dashboard prendre vie.
            </Text>
            <View style={s.welcomeBtnRow}>
              <TouchableOpacity
                style={[s.welcomeBtn, s.welcomeBtnSecondary]}
                onPress={() => navigation.navigate('CreateAccount')}
              >
                <Ionicons name="wallet-outline" size={18} color="#FFF" />
                <Text style={s.welcomeBtnText}>Compte</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.welcomeBtn, s.welcomeBtnPrimary]}
                onPress={() => navigation.navigate('MainTabs', { screen: 'NewTransactionTab' } as any)}
              >
                <Ionicons name="add-circle-outline" size={18} color="#FFF" />
                <Text style={s.welcomeBtnText}>Transaction</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <>
            {/* Solde total */}
            <BalanceCard balance={totalBalance} />

            {/* Flux financier */}
            <FlowSummaryCard
              income={flowIncome}
              expense={flowExpense}
              period={period}
              onPeriodChange={handlePeriodChange}
            />

            {/* Graphique cashflow */}
            <CashflowChart
              incomeData={chartIncome}
              expenseData={chartExpense}
              labels={chartLabels}
            />

            {/* Camembert */}
            <BalancePieChart accounts={accountBalances} />

            {/* Dernières transactions */}
            <RecentTransactionsList
              transactions={recentTransactions}
              onDelete={handleDeleteRequest}
            />
          </>
        )}
      </ScrollView>

      {/* Modal suppression */}
      <Modal
        visible={deleteId !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setDeleteId(null)}
      >
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            <Text style={s.modalTitle}>Supprimer cette transaction ?</Text>
            <Text style={s.modalDesc}>
              Le solde du compte sera ajusté en conséquence. Cette action est irréversible.
            </Text>

            <View style={s.modalBtnRow}>
              <TouchableOpacity
                style={s.modalCancelBtn}
                onPress={() => setDeleteId(null)}
              >
                <Text style={s.modalCancelText}>Annuler</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[s.modalDeleteBtn, deleting && { opacity: 0.6 }]}
                onPress={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={s.modalDeleteText}>Supprimer</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
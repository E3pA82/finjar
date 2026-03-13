import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  SectionList,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { Transaction, TransactionFilters } from '../../types/transaction';
import { useTransactions } from '../../hooks/useTransactions';
import { useAccounts } from '../../hooks/useAccounts';
import { useCurrency } from '../../context/CurrencyContext';
import { getDateRangeForPeriod, formatDate } from '../../utils/formatters';
import { TransactionCard } from '../../components/transactions';
import SearchBar from '../../components/transactions/SearchBar';
import FilterBar, {
  AccountTypeFilter,
  TransTypeFilter,
  PeriodFilter,
} from '../../components/transactions/FilterBar';
import FilterModal from '../../components/transactions/FilterModal';
import s from './HistoryScreen.styles';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const PAGE_SIZE = 20;

interface Section {
  title: string;
  data: Transaction[];
}

export default function HistoryScreen() {
  const navigation = useNavigation<Nav>();
  const { getFiltered, remove } = useTransactions();
  const { accounts } = useAccounts();
  const { formatAmount } = useCurrency();

  // Data
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);

  // Filters
  const [search, setSearch] = useState('');
  const [accountTypeFilter, setAccountTypeFilter] = useState<AccountTypeFilter>('all');
  const [transTypeFilter, setTransTypeFilter] = useState<TransTypeFilter>('all');
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('all');
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [showFilterModal, setShowFilterModal] = useState(false);

  // Context menu
  const [menuTransaction, setMenuTransaction] = useState<Transaction | null>(null);

  // Delete
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Summary
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);

  const activeFilterCount = [
    accountTypeFilter !== 'all',
    transTypeFilter !== 'all',
    periodFilter !== 'all',
    selectedAccountId !== null,
    search.length > 0,
  ].filter(Boolean).length;

  function buildFilters(): TransactionFilters {
    const filters: TransactionFilters = {
      limit: PAGE_SIZE,
      page: 1,
    };

    if (search) filters.search = search;
    if (transTypeFilter !== 'all') filters.type = transTypeFilter;
    if (accountTypeFilter !== 'all') filters.accountType = accountTypeFilter;
    if (selectedAccountId) filters.accountId = selectedAccountId;

    if (periodFilter !== 'all' && periodFilter !== 'custom') {
      const { startDate, endDate } = getDateRangeForPeriod(periodFilter);
      filters.startDate = startDate;
      filters.endDate = endDate;
    } else if (periodFilter === 'custom') {
      if (customStartDate) filters.startDate = customStartDate;
      if (customEndDate) filters.endDate = customEndDate;
    }

    return filters;
  }

  const loadData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const filters = buildFilters();
      filters.page = 1;
      const { data, total } = await getFiltered(filters);

      setTransactions(data);
      setTotalCount(total);
      setPage(1);

      // Compute summary
      let inc = 0;
      let exp = 0;
      data.forEach((t) => {
        if (t.type === 'income') inc += t.amount;
        else exp += t.amount;
      });
      setTotalIncome(inc);
      setTotalExpense(exp);
    } catch (error) {
      console.error('[History] Load failed:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, accountTypeFilter, transTypeFilter, periodFilter, selectedAccountId, customStartDate, customEndDate]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  useEffect(() => {
    loadData();
  }, [search, accountTypeFilter, transTypeFilter, periodFilter, selectedAccountId]);

  async function loadMore() {
    if (loadingMore || transactions.length >= totalCount) return;

    setLoadingMore(true);
    try {
      const filters = buildFilters();
      filters.page = page + 1;
      const { data } = await getFiltered(filters);

      setTransactions((prev) => [...prev, ...data]);
      setPage((p) => p + 1);

      data.forEach((t) => {
        if (t.type === 'income') setTotalIncome((p) => p + t.amount);
        else setTotalExpense((p) => p + t.amount);
      });
    } catch (error) {
      console.error('[History] Load more failed:', error);
    } finally {
      setLoadingMore(false);
    }
  }

  function handleApplyFilters(filters: {
    accountType: AccountTypeFilter;
    transType: TransTypeFilter;
    period: PeriodFilter;
    accountId: string | null;
    startDate: string;
    endDate: string;
  }) {
    setAccountTypeFilter(filters.accountType);
    setTransTypeFilter(filters.transType);
    setPeriodFilter(filters.period);
    setSelectedAccountId(filters.accountId);
    setCustomStartDate(filters.startDate);
    setCustomEndDate(filters.endDate);
  }

  function handleResetFilters() {
    setSearch('');
    setAccountTypeFilter('all');
    setTransTypeFilter('all');
    setPeriodFilter('all');
    setSelectedAccountId(null);
    setCustomStartDate('');
    setCustomEndDate('');
  }

  function handleView(t: Transaction) {
    setMenuTransaction(null);
    const targetId = t.parent_transaction_id || t.id;
    navigation.navigate('TransactionDetail', { transactionId: targetId });
  }

  function handleEdit(t: Transaction) {
    setMenuTransaction(null);
    navigation.navigate('EditTransaction', { transactionId: t.id });
  }

  function handleDeleteRequest(t: Transaction) {
    setMenuTransaction(null);
    setDeleteId(t.id);
  }

  async function handleConfirmDelete() {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await remove(deleteId);
      await loadData();
    } catch (error) {
      console.error('[History] Delete failed:', error);
    } finally {
      setDeleting(false);
      setDeleteId(null);
    }
  }

  // Group transactions by date
  function groupByDate(items: Transaction[]): Section[] {
    const groups: Record<string, Transaction[]> = {};

    items.forEach((t) => {
      const dateKey = t.date;
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(t);
    });

    return Object.keys(groups)
      .sort((a, b) => b.localeCompare(a))
      .map((dateKey) => ({
        title: formatDate(dateKey, 'relative'),
        data: groups[dateKey],
      }));
  }

  const sections = groupByDate(transactions);
  const hasMore = transactions.length < totalCount;
  const isEmpty = transactions.length === 0 && !loading;
  const hasFilters = activeFilterCount > 0;

  return (
    <View style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <Text style={s.headerTitle}>Historique</Text>
      </View>

      <View style={s.content}>
        {/* Search */}
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher une transaction..."
        />

        {/* Filter bar */}
        <FilterBar
          accountTypeFilter={accountTypeFilter}
          transTypeFilter={transTypeFilter}
          periodFilter={periodFilter}
          onAccountTypeChange={setAccountTypeFilter}
          onTransTypeChange={setTransTypeFilter}
          onPeriodChange={setPeriodFilter}
          onOpenFilters={() => setShowFilterModal(true)}
          onReset={handleResetFilters}
          activeCount={activeFilterCount}
        />

        {/* Summary */}
        {!isEmpty ? (
          <View style={s.summaryRow}>
            <View style={s.summaryItem}>
              <Text style={[s.summaryValue, { color: '#F8FAFC' }]}>
                {transactions.length}
              </Text>
              <Text style={s.summaryLabel}>Transactions</Text>
            </View>
            <View style={s.summaryDivider} />
            <View style={s.summaryItem}>
              <Text style={[s.summaryValue, { color: '#22C55E' }]}>
                {formatAmount(totalIncome)}
              </Text>
              <Text style={s.summaryLabel}>Entrées</Text>
            </View>
            <View style={s.summaryDivider} />
            <View style={s.summaryItem}>
              <Text style={[s.summaryValue, { color: '#EF4444' }]}>
                {formatAmount(totalExpense)}
              </Text>
              <Text style={s.summaryLabel}>Sorties</Text>
            </View>
          </View>
        ) : null}

        {/* List */}
        {loading && !refreshing ? (
          <View style={s.emptyContainer}>
            <ActivityIndicator size="large" color="#6366F1" />
          </View>
        ) : isEmpty ? (
          <View style={s.emptyContainer}>
            <View style={s.emptyIconCircle}>
              <Ionicons
                name={hasFilters ? 'search-outline' : 'receipt-outline'}
                size={30}
                color="#6366F1"
              />
            </View>
            <Text style={s.emptyTitle}>
              {hasFilters
                ? 'Aucun résultat'
                : 'Aucune transaction'}
            </Text>
            <Text style={s.emptyDesc}>
              {hasFilters
                ? 'Aucune transaction ne correspond aux filtres sélectionnés.'
                : 'Ajoutez votre première transaction pour la voir apparaître ici.'}
            </Text>
            {hasFilters ? (
              <TouchableOpacity style={s.emptyBtn} onPress={handleResetFilters}>
                <Ionicons name="refresh" size={16} color="#FFF" />
                <Text style={s.emptyBtnText}>Réinitialiser</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={s.emptyBtn}
                onPress={() =>
                  navigation.navigate('MainTabs', { screen: 'NewTransactionTab' } as any)
                }
              >
                <Ionicons name="add-circle" size={16} color="#FFF" />
                <Text style={s.emptyBtnText}>Ajouter</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <SectionList
            sections={sections}
            keyExtractor={(item) => item.id}
            renderSectionHeader={({ section }) => (
              <View style={s.sectionHeader}>
                <Text style={s.sectionTitle}>{section.title}</Text>
              </View>
            )}
            renderItem={({ item }) => (
              <TransactionCard
                transaction={item}
                onPress={() => handleView(item)}
                onLongPress={() => setMenuTransaction(item)}
              />
            )}
            contentContainerStyle={s.listContent}
            showsVerticalScrollIndicator={false}
            stickySectionHeadersEnabled={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => loadData(true)}
                tintColor="#6366F1"
                colors={['#6366F1']}
                progressBackgroundColor="#1E293B"
              />
            }
            ListFooterComponent={
              hasMore ? (
                <TouchableOpacity
                  style={s.loadMoreBtn}
                  onPress={loadMore}
                  disabled={loadingMore}
                >
                  {loadingMore ? (
                    <ActivityIndicator color="#6366F1" size="small" />
                  ) : (
                    <Text style={s.loadMoreText}>Charger plus</Text>
                  )}
                </TouchableOpacity>
              ) : null
            }
          />
        )}
      </View>

      {/* Context menu */}
      <Modal
        visible={menuTransaction !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuTransaction(null)}
      >
        <TouchableOpacity
          style={s.menuOverlay}
          activeOpacity={1}
          onPress={() => setMenuTransaction(null)}
        >
          <View style={s.menuContent}>
            <TouchableOpacity
              style={s.menuItem}
              onPress={() => menuTransaction && handleView(menuTransaction)}
            >
              <Ionicons name="eye-outline" size={20} color="#F8FAFC" />
              <Text style={s.menuItemText}>Voir détails</Text>
            </TouchableOpacity>

            {menuTransaction && !menuTransaction.parent_transaction_id ? (
              <>
                <View style={s.menuDivider} />
                <TouchableOpacity
                  style={s.menuItem}
                  onPress={() => menuTransaction && handleEdit(menuTransaction)}
                >
                  <Ionicons name="create-outline" size={20} color="#F8FAFC" />
                  <Text style={s.menuItemText}>Modifier</Text>
                </TouchableOpacity>
                <View style={s.menuDivider} />
                <TouchableOpacity
                  style={s.menuItem}
                  onPress={() => menuTransaction && handleDeleteRequest(menuTransaction)}
                >
                  <Ionicons name="trash-outline" size={20} color="#EF4444" />
                  <Text style={[s.menuItemText, s.menuItemDanger]}>Supprimer</Text>
                </TouchableOpacity>
              </>
            ) : null}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Delete modal */}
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
              Le solde du compte sera ajusté. Cette action est irréversible.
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

      {/* Filter modal */}
      <FilterModal
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        accountTypeFilter={accountTypeFilter}
        transTypeFilter={transTypeFilter}
        periodFilter={periodFilter}
        selectedAccountId={selectedAccountId}
        customStartDate={customStartDate}
        customEndDate={customEndDate}
        accounts={accounts}
        onApply={handleApplyFilters}
        onReset={handleResetFilters}
      />
    </View>
  );
}
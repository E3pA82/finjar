import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { Account } from '../../types/account';
import { formatDate } from '../../utils/formatters';
import {
  AccountTypeFilter,
  TransTypeFilter,
  PeriodFilter,
} from './FilterBar';
import s from './FilterModal.styles';

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  accountTypeFilter: AccountTypeFilter;
  transTypeFilter: TransTypeFilter;
  periodFilter: PeriodFilter;
  selectedAccountId: string | null;
  customStartDate: string;
  customEndDate: string;
  accounts: Account[];
  onApply: (filters: {
    accountType: AccountTypeFilter;
    transType: TransTypeFilter;
    period: PeriodFilter;
    accountId: string | null;
    startDate: string;
    endDate: string;
  }) => void;
  onReset: () => void;
}

export default function FilterModal({
  visible,
  onClose,
  accountTypeFilter,
  transTypeFilter,
  periodFilter,
  selectedAccountId,
  customStartDate,
  customEndDate,
  accounts,
  onApply,
  onReset,
}: FilterModalProps) {
  const [localAccountType, setLocalAccountType] = useState(accountTypeFilter);
  const [localTransType, setLocalTransType] = useState(transTypeFilter);
  const [localPeriod, setLocalPeriod] = useState(periodFilter);
  const [localAccountId, setLocalAccountId] = useState(selectedAccountId);
  const [localStartDate, setLocalStartDate] = useState(customStartDate);
  const [localEndDate, setLocalEndDate] = useState(customEndDate);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  // Sync when modal opens
  React.useEffect(() => {
    if (visible) {
      setLocalAccountType(accountTypeFilter);
      setLocalTransType(transTypeFilter);
      setLocalPeriod(periodFilter);
      setLocalAccountId(selectedAccountId);
      setLocalStartDate(customStartDate);
      setLocalEndDate(customEndDate);
    }
  }, [visible]);

  function handleApply() {
    onApply({
      accountType: localAccountType,
      transType: localTransType,
      period: localPeriod,
      accountId: localAccountId,
      startDate: localStartDate,
      endDate: localEndDate,
    });
    onClose();
  }

  function handleReset() {
    setLocalAccountType('all');
    setLocalTransType('all');
    setLocalPeriod('all');
    setLocalAccountId(null);
    setLocalStartDate('');
    setLocalEndDate('');
    onReset();
    onClose();
  }

  const TRANS_TYPES: { value: TransTypeFilter; label: string; icon: string; color: string }[] = [
    { value: 'all', label: 'Toutes', icon: 'swap-vertical', color: '#94A3B8' },
    { value: 'income', label: 'Entrées', icon: 'arrow-up', color: '#22C55E' },
    { value: 'expense', label: 'Sorties', icon: 'arrow-down', color: '#EF4444' },
  ];

  const PERIODS: { value: PeriodFilter; label: string }[] = [
    { value: 'all', label: 'Tout' },
    { value: '7d', label: '7 jours' },
    { value: '30d', label: '30 jours' },
    { value: '90d', label: '90 jours' },
    { value: '1y', label: '1 an' },
    { value: 'custom', label: 'Personnalisé' },
  ];

  const ACCOUNT_TYPES: { value: AccountTypeFilter; label: string; icon: string }[] = [
    { value: 'all', label: 'Tous', icon: 'apps' },
    { value: 'percentage', label: 'Comptes %', icon: 'pie-chart' },
    { value: 'unrelated', label: 'Libres', icon: 'albums' },
  ];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={s.overlay}>
        <View style={s.content}>
          <View style={s.header}>
            <Text style={s.headerTitle}>Filtres</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#F8FAFC" />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
            {/* Type transaction */}
            <View style={s.section}>
              <Text style={s.sectionTitle}>Type de transaction</Text>
              <View style={s.optionRow}>
                {TRANS_TYPES.map((t) => (
                  <TouchableOpacity
                    key={t.value}
                    style={[s.option, localTransType === t.value && s.optionActive]}
                    onPress={() => setLocalTransType(t.value)}
                  >
                    <Ionicons
                      name={t.icon as any}
                      size={16}
                      color={localTransType === t.value ? t.color : '#64748B'}
                    />
                    <Text style={[s.optionText, localTransType === t.value && s.optionTextActive]}>
                      {t.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Type de compte */}
            <View style={s.section}>
              <Text style={s.sectionTitle}>Type de compte</Text>
              <View style={s.optionRow}>
                {ACCOUNT_TYPES.map((t) => (
                  <TouchableOpacity
                    key={t.value}
                    style={[s.option, localAccountType === t.value && s.optionActive]}
                    onPress={() => setLocalAccountType(t.value)}
                  >
                    <Ionicons
                      name={t.icon as any}
                      size={16}
                      color={localAccountType === t.value ? '#818CF8' : '#64748B'}
                    />
                    <Text style={[s.optionText, localAccountType === t.value && s.optionTextActive]}>
                      {t.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Compte spécifique */}
            <View style={s.section}>
              <Text style={s.sectionTitle}>Compte</Text>
              <TouchableOpacity
                style={[s.accountItem, !localAccountId && s.accountItemActive]}
                onPress={() => setLocalAccountId(null)}
              >
                <Ionicons name="apps" size={16} color="#94A3B8" style={{ marginRight: 10 }} />
                <Text style={s.accountName}>Tous les comptes</Text>
              </TouchableOpacity>
              {accounts.map((acc) => (
                <TouchableOpacity
                  key={acc.id}
                  style={[s.accountItem, localAccountId === acc.id && s.accountItemActive]}
                  onPress={() => setLocalAccountId(localAccountId === acc.id ? null : acc.id)}
                >
                  <View style={[s.accountDot, { backgroundColor: acc.color }]} />
                  <Text style={s.accountName}>{acc.name}</Text>
                  {acc.type === 'percentage' ? (
                    <Text style={s.accountPct}>{acc.percentage}%</Text>
                  ) : null}
                </TouchableOpacity>
              ))}
            </View>

            {/* Période */}
            <View style={s.section}>
              <Text style={s.sectionTitle}>Période</Text>
              <View style={s.optionRow}>
                {PERIODS.map((p) => (
                  <TouchableOpacity
                    key={p.value}
                    style={[s.option, localPeriod === p.value && s.optionActive]}
                    onPress={() => setLocalPeriod(p.value)}
                  >
                    <Text style={[s.optionText, localPeriod === p.value && s.optionTextActive]}>
                      {p.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {localPeriod === 'custom' ? (
                <View style={[s.dateRow, { marginTop: 12 }]}>
                  <TouchableOpacity
                    style={s.dateBtn}
                    onPress={() => setShowStartPicker(true)}
                  >
                    <Ionicons name="calendar-outline" size={16} color="#64748B" />
                    <Text style={s.dateValue}>
                      {localStartDate ? formatDate(localStartDate, 'short') : 'Début'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={s.dateBtn}
                    onPress={() => setShowEndPicker(true)}
                  >
                    <Ionicons name="calendar-outline" size={16} color="#64748B" />
                    <Text style={s.dateValue}>
                      {localEndDate ? formatDate(localEndDate, 'short') : 'Fin'}
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : null}

              {showStartPicker ? (
                <DateTimePicker
                  value={localStartDate ? new Date(localStartDate) : new Date()}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={(_, d) => {
                    setShowStartPicker(Platform.OS === 'ios');
                    if (d) setLocalStartDate(d.toISOString().split('T')[0]);
                  }}
                  maximumDate={new Date()}
                  themeVariant="dark"
                />
              ) : null}

              {showEndPicker ? (
                <DateTimePicker
                  value={localEndDate ? new Date(localEndDate) : new Date()}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={(_, d) => {
                    setShowEndPicker(Platform.OS === 'ios');
                    if (d) setLocalEndDate(d.toISOString().split('T')[0]);
                  }}
                  maximumDate={new Date()}
                  themeVariant="dark"
                />
              ) : null}
            </View>
          </ScrollView>

          {/* Boutons */}
          <View style={s.btnRow}>
            <TouchableOpacity style={s.resetBtn} onPress={handleReset}>
              <Ionicons name="refresh" size={16} color="#F8FAFC" />
              <Text style={s.resetBtnText}>Réinitialiser</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.applyBtn} onPress={handleApply}>
              <Text style={s.applyBtnText}>Appliquer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
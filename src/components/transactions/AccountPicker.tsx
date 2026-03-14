import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Account } from '../../types/account';
import { useCurrency } from '../../context/CurrencyContext';
import s from './AccountPicker.styles';

interface AccountPickerProps {
  accounts: Account[];
  selectedId: string | null;
  onSelect: (accountId: string) => void;
  error?: string;
  label?: string;
}

export default function AccountPicker({
  accounts,
  selectedId,
  onSelect,
  error,
  label,
}: AccountPickerProps) {
  const { formatAmount } = useCurrency();
  const [visible, setVisible] = useState(false);

  const selected = accounts.find((a) => a.id === selectedId);
  const pctAccounts = accounts.filter((a) => a.type === 'percentage');
  const freeAccounts = accounts.filter((a) => a.type === 'unrelated');

  function handleSelect(id: string) {
    onSelect(id);
    setVisible(false);
  }

  function renderItem(account: Account) {
    const isActive = selectedId === account.id;
    return (
      <TouchableOpacity
        key={account.id}
        style={[s.item, isActive && s.itemActive]}
        onPress={() => handleSelect(account.id)}
        activeOpacity={0.7}
      >
        <View style={[s.itemIconWrapper, { backgroundColor: account.color + '20' }]}>
          <Ionicons name={account.icon as any} size={20} color={account.color} />
        </View>
        <View style={s.itemInfo}>
          <Text style={s.itemName}>{account.name}</Text>
          <Text style={s.itemBalance}>{formatAmount(account.balance)}</Text>
        </View>
        {account.type === 'percentage' ? (
          <Text style={s.itemPct}>{account.percentage}%</Text>
        ) : null}
        {isActive ? (
          <Ionicons name="checkmark-circle" size={22} color="#6366F1" style={s.checkIcon} />
        ) : null}
      </TouchableOpacity>
    );
  }

  return (
    <>
      <TouchableOpacity
        style={[s.trigger, error ? s.triggerError : null]}
        onPress={() => setVisible(true)}
        activeOpacity={0.7}
      >
        {selected ? (
          <>
            <View style={[s.selectedDot, { backgroundColor: selected.color }]} />
            <Text style={s.triggerText}>{selected.name}</Text>
            <Text style={{ color: '#94A3B8', fontSize: 13, marginRight: 8 }}>
              {formatAmount(selected.balance)}
            </Text>
          </>
        ) : (
          <>
            <Ionicons name="wallet-outline" size={20} color="#64748B" style={s.triggerIcon} />
            <Text style={[s.triggerText, s.triggerPlaceholder]}>
              {label || 'Sélectionner un compte'}
            </Text>
          </>
        )}
        <Ionicons name="chevron-down" size={18} color="#64748B" />
      </TouchableOpacity>

      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={() => setVisible(false)}
      >
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>{label || 'Sélectionner un compte'}</Text>
              <TouchableOpacity onPress={() => setVisible(false)}>
                <Ionicons name="close" size={24} color="#F8FAFC" />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
            >
              {pctAccounts.length > 0 ? (
                <>
                  <Text style={s.sectionLabel}>Comptes à pourcentage</Text>
                  {pctAccounts.map(renderItem)}
                </>
              ) : null}

              {freeAccounts.length > 0 ? (
                <>
                  <Text style={s.sectionLabel}>Comptes libres</Text>
                  {freeAccounts.map(renderItem)}
                </>
              ) : null}

              {pctAccounts.length === 0 && freeAccounts.length === 0 ? (
                <View style={{ alignItems: 'center', paddingVertical: 30 }}>
                  <Ionicons name="wallet-outline" size={36} color="#334155" />
                  <Text style={{ color: '#64748B', fontSize: 14, marginTop: 8 }}>
                    Aucun compte disponible
                  </Text>
                </View>
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}
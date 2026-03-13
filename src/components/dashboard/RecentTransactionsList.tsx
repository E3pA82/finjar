import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Transaction } from '../../types/transaction';
import { RootStackParamList } from '../../navigation/types';
import { TransactionCard } from '../transactions';
import s from './RecentTransactionsList.styles';

type Nav = NativeStackNavigationProp<RootStackParamList>;

interface RecentTransactionsListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
}

export default function RecentTransactionsList({
  transactions,
  onDelete,
}: RecentTransactionsListProps) {
  const navigation = useNavigation<Nav>();
  const [menuTransaction, setMenuTransaction] = useState<Transaction | null>(null);

  function handleView(t: Transaction) {
    setMenuTransaction(null);
    const targetId = t.parent_transaction_id || t.id;
    navigation.navigate('TransactionDetail', { transactionId: targetId });
  }

  function handleEdit(t: Transaction) {
    setMenuTransaction(null);
    navigation.navigate('EditTransaction', { transactionId: t.id });
  }

  function handleDelete(t: Transaction) {
    setMenuTransaction(null);
    onDelete(t.id);
  }

  function goToHistory() {
    navigation.navigate('MainTabs', { screen: 'HistoryTab' } as any);
  }

  return (
    <View style={s.card}>
      <View style={s.headerRow}>
        <Text style={s.title}>Dernières transactions</Text>
        <TouchableOpacity style={s.viewAllBtn} onPress={goToHistory}>
          <Text style={s.viewAllText}>Voir tout</Text>
          <Ionicons name="chevron-forward" size={16} color="#6366F1" />
        </TouchableOpacity>
      </View>

      {transactions.length === 0 ? (
        <View style={s.emptyContainer}>
          <Ionicons name="receipt-outline" size={36} color="#334155" />
          <Text style={s.emptyText}>Aucune transaction</Text>
        </View>
      ) : (
        transactions.map((t) => (
          <TransactionCard
            key={t.id}
            transaction={t}
            onPress={() => handleView(t)}
            onLongPress={() => setMenuTransaction(t)}
          />
        ))
      )}

      {/* Menu contextuel */}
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
                  onPress={() => handleEdit(menuTransaction)}
                >
                  <Ionicons name="create-outline" size={20} color="#F8FAFC" />
                  <Text style={s.menuItemText}>Modifier</Text>
                </TouchableOpacity>

                <View style={s.menuDivider} />
                <TouchableOpacity
                  style={s.menuItem}
                  onPress={() => handleDelete(menuTransaction)}
                >
                  <Ionicons name="trash-outline" size={20} color="#EF4444" />
                  <Text style={[s.menuItemText, s.menuItemDanger]}>
                    Supprimer
                  </Text>
                </TouchableOpacity>
              </>
            ) : null}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}
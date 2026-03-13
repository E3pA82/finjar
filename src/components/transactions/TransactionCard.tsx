import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Transaction } from '../../types/transaction';
import { useCurrency } from '../../context/CurrencyContext';
import { formatDate } from '../../utils/formatters';
import s from './TransactionCard.styles';

interface TransactionCardProps {
  transaction: Transaction;
  onPress?: () => void;
  onLongPress?: () => void;
}

export default function TransactionCard({
  transaction,
  onPress,
  onLongPress,
}: TransactionCardProps) {
  const { formatAmount } = useCurrency();

  const isIncome = transaction.type === 'income';
  const isAutoAllocated = transaction.is_auto_allocated === 1 && !transaction.parent_transaction_id;

  return (
    <TouchableOpacity
      style={s.card}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      {/* Icône */}
      <View style={[s.iconWrapper, isIncome ? s.incomeIcon : s.expenseIcon]}>
        <Ionicons
          name={isIncome ? 'arrow-up-circle' : 'arrow-down-circle'}
          size={24}
          color={isIncome ? '#22C55E' : '#EF4444'}
        />
      </View>

      {/* Info */}
      <View style={s.info}>
        <View style={s.topRow}>
          <Text style={s.reason} numberOfLines={1}>
            {transaction.reason}
          </Text>
          {isAutoAllocated ? (
            <View style={s.autoBadge}>
              <Ionicons name="git-branch-outline" size={10} color="#818CF8" />
              <Text style={s.autoBadgeText}>Auto</Text>
            </View>
          ) : null}
        </View>

        <View style={s.bottomRow}>
          {transaction.account_name ? (
            <View style={s.accountBadge}>
              <View
                style={[
                  s.accountDot,
                  { backgroundColor: transaction.account_color || '#6366F1' },
                ]}
              />
              <Text style={s.accountName} numberOfLines={1}>
                {transaction.account_name}
              </Text>
            </View>
          ) : null}
          <Text style={s.date}>{formatDate(transaction.date, 'relative')}</Text>
        </View>
      </View>

      {/* Montant */}
      <View style={s.amountCol}>
        <Text style={[s.amount, isIncome ? s.incomeAmount : s.expenseAmount]}>
          {isIncome ? '+' : '-'}{formatAmount(transaction.amount)}
        </Text>
      </View>
    </TouchableOpacity>
  );
}
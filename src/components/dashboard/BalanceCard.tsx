import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCurrency } from '../../context/CurrencyContext';
import s from './BalanceCard.styles';

interface BalanceCardProps {
  balance: number;
}

export default function BalanceCard({ balance }: BalanceCardProps) {
  const { formatAmount, currency } = useCurrency();

  return (
    <View style={s.card}>
      <View style={s.iconRow}>
        <Ionicons name="wallet" size={20} color="#6366F1" />
        <Text style={s.label}>Solde total</Text>
      </View>
      <Text style={[s.amount, balance < 0 && s.amountNegative]}>
        {formatAmount(balance)}
      </Text>
      <Text style={s.currency}>{currency.name}</Text>
    </View>
  );
}
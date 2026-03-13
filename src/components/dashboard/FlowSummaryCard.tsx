import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCurrency } from '../../context/CurrencyContext';
import s from './FlowSummaryCard.styles';

type Period = '7d' | '30d' | '90d';

interface FlowSummaryCardProps {
  income: number;
  expense: number;
  period: Period;
  onPeriodChange: (period: Period) => void;
}

const PERIODS: { value: Period; label: string }[] = [
  { value: '7d', label: '7j' },
  { value: '30d', label: '30j' },
  { value: '90d', label: '90j' },
];

export default function FlowSummaryCard({
  income,
  expense,
  period,
  onPeriodChange,
}: FlowSummaryCardProps) {
  const { formatAmount } = useCurrency();
  const net = income - expense;

  return (
    <View style={s.card}>
      <View style={s.headerRow}>
        <Text style={s.title}>Flux financier</Text>
        <View style={s.periodPills}>
          {PERIODS.map((p) => (
            <TouchableOpacity
              key={p.value}
              style={[s.pill, period === p.value && s.pillActive]}
              onPress={() => onPeriodChange(p.value)}
            >
              <Text style={[s.pillText, period === p.value && s.pillTextActive]}>
                {p.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={s.row}>
        <View style={s.item}>
          <View style={[s.itemIconCircle, s.incomeIconBg]}>
            <Ionicons name="arrow-up" size={18} color="#22C55E" />
          </View>
          <Text style={[s.itemAmount, { color: '#22C55E' }]}>
            {formatAmount(income)}
          </Text>
          <Text style={s.itemLabel}>Entrées</Text>
        </View>

        <View style={s.item}>
          <View style={[s.itemIconCircle, s.expenseIconBg]}>
            <Ionicons name="arrow-down" size={18} color="#EF4444" />
          </View>
          <Text style={[s.itemAmount, { color: '#EF4444' }]}>
            {formatAmount(expense)}
          </Text>
          <Text style={s.itemLabel}>Sorties</Text>
        </View>

        <View style={s.item}>
          <View style={[s.itemIconCircle, s.netIconBg]}>
            <Ionicons name="swap-vertical" size={18} color="#6366F1" />
          </View>
          <Text style={[s.itemAmount, { color: net >= 0 ? '#22C55E' : '#EF4444' }]}>
            {net >= 0 ? '+' : ''}{formatAmount(net)}
          </Text>
          <Text style={s.itemLabel}>Net</Text>
        </View>
      </View>
    </View>
  );
}
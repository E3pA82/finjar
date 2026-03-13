import React from 'react';
import { View, Text, Dimensions } from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';
import { useCurrency } from '../../context/CurrencyContext';
import s from './BalancePieChart.styles';

interface AccountBalance {
  id: string;
  name: string;
  balance: number;
  color: string;
}

interface BalancePieChartProps {
  accounts: AccountBalance[];
}

export default function BalancePieChart({ accounts }: BalancePieChartProps) {
  const { formatAmount } = useCurrency();
  const screenWidth = Dimensions.get('window').width - 76;

  const positiveAccounts = accounts.filter((a) => a.balance > 0);

  if (positiveAccounts.length === 0) {
    return (
      <View style={s.card}>
        <Text style={s.title}>Répartition des soldes</Text>
        <View style={s.emptyContainer}>
          <Ionicons name="pie-chart-outline" size={40} color="#334155" />
          <Text style={s.emptyText}>Aucun solde à afficher</Text>
        </View>
      </View>
    );
  }

  const totalBalance = positiveAccounts.reduce((sum, a) => sum + a.balance, 0);

  const chartData = positiveAccounts.map((account) => ({
    name: account.name.split(' - ')[0].substring(0, 8),
    balance: account.balance,
    color: account.color,
    legendFontColor: '#94A3B8',
    legendFontSize: 12,
  }));

  return (
    <View style={s.card}>
      <Text style={s.title}>Répartition des soldes</Text>
      <View style={s.chartContainer}>
        <PieChart
          data={chartData}
          width={screenWidth}
          height={180}
          chartConfig={{
            color: () => '#F8FAFC',
          }}
          accessor="balance"
          backgroundColor="transparent"
          paddingLeft="15"
          absolute={false}
        />
      </View>

      <View style={s.legendContainer}>
        {positiveAccounts.map((account) => (
          <View key={account.id} style={s.legendRow}>
            <View style={[s.legendDot, { backgroundColor: account.color }]} />
            <Text style={s.legendName} numberOfLines={1}>
              {account.name}
            </Text>
            <Text style={s.legendValue}>
              {formatAmount(account.balance)} ({Math.round((account.balance / totalBalance) * 100)}%)
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
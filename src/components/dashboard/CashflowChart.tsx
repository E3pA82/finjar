import React from 'react';
import { View, Text, Dimensions } from 'react-native';
import { BarChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';
import s from './CashflowChart.styles';

interface CashflowChartProps {
  incomeData: number[];
  expenseData: number[];
  labels: string[];
}

export default function CashflowChart({
  incomeData,
  expenseData,
  labels,
}: CashflowChartProps) {
  const screenWidth = Dimensions.get('window').width - 76;

  const hasData =
    incomeData.some((v) => v > 0) || expenseData.some((v) => v > 0);

  if (!hasData) {
    return (
      <View style={s.card}>
        <Text style={s.title}>Cashflow</Text>
        <View style={s.emptyContainer}>
          <Ionicons name="bar-chart-outline" size={40} color="#334155" />
          <Text style={s.emptyText}>Aucune donnée pour cette période</Text>
        </View>
      </View>
    );
  }

  const chartData = {
    labels: labels,
    datasets: [
      {
        data: incomeData,
        color: () => 'rgba(34, 197, 94, 0.8)',
      },
      {
        data: expenseData,
        color: () => 'rgba(239, 68, 68, 0.8)',
      },
    ],
  };

  return (
    <View style={s.card}>
      <Text style={s.title}>Cashflow</Text>
      <View style={s.chartContainer}>
        <BarChart
          data={chartData}
          width={screenWidth}
          height={200}
          yAxisLabel=""
          yAxisSuffix=""
          fromZero
          showValuesOnTopOfBars={false}
          withInnerLines={false}
          chartConfig={{
            backgroundColor: '#1E293B',
            backgroundGradientFrom: '#1E293B',
            backgroundGradientTo: '#1E293B',
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(248, 250, 252, ${opacity})`,
            labelColor: () => '#64748B',
            barPercentage: 0.4,
            propsForBackgroundLines: {
              stroke: '#334155',
              strokeWidth: 1,
            },
          }}
          style={{ borderRadius: 12 }}
        />
      </View>
      <View style={s.legendRow}>
        <View style={s.legendItem}>
          <View style={[s.legendDot, { backgroundColor: '#22C55E' }]} />
          <Text style={s.legendText}>Entrées</Text>
        </View>
        <View style={s.legendItem}>
          <View style={[s.legendDot, { backgroundColor: '#EF4444' }]} />
          <Text style={s.legendText}>Sorties</Text>
        </View>
      </View>
    </View>
  );
}
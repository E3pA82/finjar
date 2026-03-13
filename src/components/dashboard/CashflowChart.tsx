import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCurrency } from '../../context/CurrencyContext';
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
  const { formatAmount } = useCurrency();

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

  // Trouver la valeur max pour calculer les hauteurs
  const allValues = [...incomeData, ...expenseData];
  const maxValue = Math.max(...allValues, 1);
  const chartHeight = 160;

  return (
    <View style={s.card}>
      <Text style={s.title}>Cashflow</Text>

      {/* Barres */}
      <View style={s.chartArea}>
        {/* Lignes de fond */}
        <View style={s.gridLines}>
          {[1, 0.75, 0.5, 0.25, 0].map((ratio, i) => (
            <View key={i} style={s.gridLine}>
              <Text style={s.gridLabel}>
                {formatAmount(Math.round(maxValue * ratio)).split(' ')[0]}
              </Text>
              <View style={s.gridDash} />
            </View>
          ))}
        </View>

        {/* Barres groupées */}
        <View style={s.barsContainer}>
          {labels.map((label, index) => {
            const incomeVal = incomeData[index] || 0;
            const expenseVal = expenseData[index] || 0;
            const incomeHeight = (incomeVal / maxValue) * chartHeight;
            const expenseHeight = (expenseVal / maxValue) * chartHeight;

            return (
              <View key={index} style={s.barGroup}>
                <View style={s.barPair}>
                  {/* Barre entrée */}
                  <View style={s.barWrapper}>
                    <View
                      style={[
                        s.bar,
                        s.barIncome,
                        { height: Math.max(incomeHeight, incomeVal > 0 ? 4 : 0) },
                      ]}
                    />
                  </View>
                  {/* Barre sortie */}
                  <View style={s.barWrapper}>
                    <View
                      style={[
                        s.bar,
                        s.barExpense,
                        { height: Math.max(expenseHeight, expenseVal > 0 ? 4 : 0) },
                      ]}
                    />
                  </View>
                </View>
                <Text style={s.barLabel}>{label}</Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Légende */}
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
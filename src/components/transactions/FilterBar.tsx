import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import s from './FilterBar.styles';

export type AccountTypeFilter = 'all' | 'percentage' | 'unrelated';
export type TransTypeFilter = 'all' | 'income' | 'expense';
export type PeriodFilter = 'all' | '7d' | '30d' | '90d' | '1y' | 'custom';

interface FilterBarProps {
  accountTypeFilter: AccountTypeFilter;
  transTypeFilter: TransTypeFilter;
  periodFilter: PeriodFilter;
  onAccountTypeChange: (v: AccountTypeFilter) => void;
  onTransTypeChange: (v: TransTypeFilter) => void;
  onPeriodChange: (v: PeriodFilter) => void;
  onOpenFilters: () => void;
  onReset: () => void;
  activeCount: number;
}

export default function FilterBar({
  accountTypeFilter,
  transTypeFilter,
  periodFilter,
  onAccountTypeChange,
  onTransTypeChange,
  onPeriodChange,
  onOpenFilters,
  onReset,
  activeCount,
}: FilterBarProps) {
  return (
    <View style={s.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.scrollRow}
      >
        <View style={s.row}>
          {/* Bouton filtres avancés */}
          <TouchableOpacity
            style={[s.filterBtn, activeCount > 0 && s.filterBtnActive]}
            onPress={onOpenFilters}
          >
            <Ionicons
              name="options-outline"
              size={16}
              color={activeCount > 0 ? '#818CF8' : '#94A3B8'}
            />
            <Text style={s.filterBtnText}>Filtres</Text>
            {activeCount > 0 ? (
              <View style={s.badge}>
                <Text style={s.badgeText}>{activeCount}</Text>
              </View>
            ) : null}
          </TouchableOpacity>

          {/* Type transaction */}
          <TouchableOpacity
            style={[s.chip, transTypeFilter === 'income' && s.chipActive]}
            onPress={() =>
              onTransTypeChange(transTypeFilter === 'income' ? 'all' : 'income')
            }
          >
            <Ionicons
              name="arrow-up"
              size={14}
              color={transTypeFilter === 'income' ? '#22C55E' : '#94A3B8'}
            />
            <Text
              style={[
                s.chipText,
                transTypeFilter === 'income' && { color: '#22C55E' },
              ]}
            >
              Entrées
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[s.chip, transTypeFilter === 'expense' && s.chipActive]}
            onPress={() =>
              onTransTypeChange(transTypeFilter === 'expense' ? 'all' : 'expense')
            }
          >
            <Ionicons
              name="arrow-down"
              size={14}
              color={transTypeFilter === 'expense' ? '#EF4444' : '#94A3B8'}
            />
            <Text
              style={[
                s.chipText,
                transTypeFilter === 'expense' && { color: '#EF4444' },
              ]}
            >
              Sorties
            </Text>
          </TouchableOpacity>

          {/* Période rapide */}
          {(['7d', '30d', '90d'] as PeriodFilter[]).map((p) => (
            <TouchableOpacity
              key={p}
              style={[s.chip, periodFilter === p && s.chipActive]}
              onPress={() => onPeriodChange(periodFilter === p ? 'all' : p)}
            >
              <Ionicons
                name="calendar-outline"
                size={14}
                color={periodFilter === p ? '#818CF8' : '#94A3B8'}
              />
              <Text style={[s.chipText, periodFilter === p && s.chipTextActive]}>
                {p === '7d' ? '7j' : p === '30d' ? '30j' : '90j'}
              </Text>
            </TouchableOpacity>
          ))}

          {/* Type compte */}
          <TouchableOpacity
            style={[s.chip, accountTypeFilter === 'percentage' && s.chipActive]}
            onPress={() =>
              onAccountTypeChange(
                accountTypeFilter === 'percentage' ? 'all' : 'percentage'
              )
            }
          >
            <Ionicons
              name="pie-chart"
              size={14}
              color={accountTypeFilter === 'percentage' ? '#818CF8' : '#94A3B8'}
            />
            <Text
              style={[
                s.chipText,
                accountTypeFilter === 'percentage' && s.chipTextActive,
              ]}
            >
              %
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[s.chip, accountTypeFilter === 'unrelated' && s.chipActive]}
            onPress={() =>
              onAccountTypeChange(
                accountTypeFilter === 'unrelated' ? 'all' : 'unrelated'
              )
            }
          >
            <Ionicons
              name="albums"
              size={14}
              color={accountTypeFilter === 'unrelated' ? '#818CF8' : '#94A3B8'}
            />
            <Text
              style={[
                s.chipText,
                accountTypeFilter === 'unrelated' && s.chipTextActive,
              ]}
            >
              Libres
            </Text>
          </TouchableOpacity>

          {/* Reset */}
          {activeCount > 0 ? (
            <TouchableOpacity style={s.resetBtn} onPress={onReset}>
              <Ionicons name="refresh" size={14} color="#EF4444" />
              <Text style={s.resetText}>Reset</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}
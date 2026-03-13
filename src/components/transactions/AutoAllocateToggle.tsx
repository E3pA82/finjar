import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Account } from '../../types/account';
import { useCurrency } from '../../context/CurrencyContext';
import s from './AutoAllocateToggle.styles';

interface AutoAllocateToggleProps {
  enabled: boolean;
  onToggle: (value: boolean) => void;
  amount: number;
  percentageAccounts: Account[];
}

export default function AutoAllocateToggle({
  enabled,
  onToggle,
  amount,
  percentageAccounts,
}: AutoAllocateToggleProps) {
  const { formatAmount } = useCurrency();

  const parsedAmount = amount || 0;

  return (
    <View style={s.container}>
      {/* Toggle */}
      <TouchableOpacity
        style={s.toggleRow}
        onPress={() => onToggle(!enabled)}
        activeOpacity={0.7}
      >
        <Ionicons
          name="git-branch-outline"
          size={22}
          color={enabled ? '#6366F1' : '#64748B'}
          style={{ marginRight: 12 }}
        />
        <View style={s.toggleInfo}>
          <Text style={s.toggleTitle}>Répartition automatique</Text>
          <Text style={s.toggleDesc}>
            Diviser selon les pourcentages des comptes
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => onToggle(!enabled)}
          activeOpacity={0.8}
        >
          <View style={[s.switchTrack, enabled ? s.switchTrackOn : s.switchTrackOff]}>
            <View style={[s.switchThumb, enabled ? s.switchThumbOn : s.switchThumbOff]} />
          </View>
        </TouchableOpacity>
      </TouchableOpacity>

      {/* Preview */}
      {enabled && percentageAccounts.length > 0 ? (
        <View style={s.preview}>
          <Text style={s.previewTitle}>Répartition</Text>

          {percentageAccounts.map((account) => {
            const allocated = Math.round((parsedAmount * account.percentage / 100) * 100) / 100;
            return (
              <View key={account.id} style={s.previewRow}>
                <View style={[s.previewDot, { backgroundColor: account.color }]} />
                <Text style={s.previewName} numberOfLines={1}>
                  {account.name}
                </Text>
                <Text style={s.previewPct}>{account.percentage}%</Text>
                <Text style={s.previewAmount}>
                  {parsedAmount > 0 ? `+${formatAmount(allocated)}` : '-'}
                </Text>
              </View>
            );
          })}

          <View style={s.previewTotal}>
            <Text style={s.previewTotalLabel}>Total</Text>
            <Text style={s.previewTotalAmount}>
              {parsedAmount > 0 ? formatAmount(parsedAmount) : '-'}
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}
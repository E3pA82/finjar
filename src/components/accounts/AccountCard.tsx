import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Account } from '../../types/account';
import { useCurrency } from '../../context/CurrencyContext';
import s from './AccountCard.styles';

interface AccountCardProps {
  account: Account;
  onPress?: () => void;
}

export default function AccountCard({ account, onPress }: AccountCardProps) {
  const { formatAmount } = useCurrency();

  const isPercentage = account.type === 'percentage';

  return (
    <TouchableOpacity
      style={s.card}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      {/* Icône */}
      <View style={[s.iconWrapper, { backgroundColor: account.color + '20' }]}>
        <Ionicons
          name={(account.icon as any) || 'wallet'}
          size={24}
          color={account.color}
        />
      </View>

      {/* Info */}
      <View style={s.info}>
        <View style={s.topRow}>
          <Text style={s.name} numberOfLines={1}>{account.name}</Text>
          <View style={[s.badge, isPercentage ? s.badgePercentage : s.badgeUnrelated]}>
            <Text style={[s.badgeText, isPercentage ? s.badgeTextPercentage : s.badgeTextUnrelated]}>
              {isPercentage ? `${account.percentage}%` : 'Libre'}
            </Text>
          </View>
        </View>

        <Text style={s.balance}>{formatAmount(account.balance)}</Text>

        {isPercentage ? (
          <>
            <View style={s.progressBarBg}>
              <View
                style={[
                  s.progressBarFill,
                  {
                    width: `${Math.min(account.percentage, 100)}%`,
                    backgroundColor: account.color,
                  },
                ]}
              />
            </View>
            <Text style={s.percentageText}>
              {account.percentage}% du revenu
            </Text>
          </>
        ) : null}
      </View>

      {/* Chevron */}
      {onPress ? (
        <Ionicons
          name="chevron-forward"
          size={20}
          color="#64748B"
          style={s.chevron}
        />
      ) : null}
    </TouchableOpacity>
  );
}
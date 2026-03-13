import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AccountType } from '../../types/account';
import s from './AccountTypeSelector.styles';

interface AccountTypeSelectorProps {
  value: AccountType;
  onChange: (type: AccountType) => void;
}

export default function AccountTypeSelector({ value, onChange }: AccountTypeSelectorProps) {
  return (
    <View style={s.container}>
      {/* Compte à pourcentage */}
      <TouchableOpacity
        style={[s.option, value === 'percentage' && s.optionActive]}
        onPress={() => onChange('percentage')}
        activeOpacity={0.7}
      >
        <View style={[s.iconCircle, value === 'percentage' ? s.iconCircleActive : s.iconCircleInactive]}>
          <Ionicons
            name="pie-chart"
            size={22}
            color={value === 'percentage' ? '#6366F1' : '#64748B'}
          />
        </View>
        <Text style={[s.optionTitle, value === 'percentage' && s.optionTitleActive]}>
          Compte à %
        </Text>
        <Text style={s.optionDesc}>
          Reçoit un % de chaque revenu auto-alloué
        </Text>
      </TouchableOpacity>

      {/* Compte libre */}
      <TouchableOpacity
        style={[s.option, value === 'unrelated' && s.optionActive]}
        onPress={() => onChange('unrelated')}
        activeOpacity={0.7}
      >
        <View style={[s.iconCircle, value === 'unrelated' ? s.iconCircleActive : s.iconCircleInactive]}>
          <Ionicons
            name="albums"
            size={22}
            color={value === 'unrelated' ? '#6366F1' : '#64748B'}
          />
        </View>
        <Text style={[s.optionTitle, value === 'unrelated' && s.optionTitleActive]}>
          Compte libre
        </Text>
        <Text style={s.optionDesc}>
          Géré manuellement, pas d'auto-allocation
        </Text>
      </TouchableOpacity>
    </View>
  );
}
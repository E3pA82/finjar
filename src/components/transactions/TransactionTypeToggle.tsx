import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TransactionType } from '../../types/transaction';
import s from './TransactionTypeToggle.styles';

interface TransactionTypeToggleProps {
  value: TransactionType;
  onChange: (type: TransactionType) => void;
}

export default function TransactionTypeToggle({ value, onChange }: TransactionTypeToggleProps) {
  return (
    <View style={s.container}>
      <TouchableOpacity
        style={[s.option, value === 'income' && s.incomeActive]}
        onPress={() => onChange('income')}
        activeOpacity={0.7}
      >
        <Ionicons
          name="trending-up"
          size={20}
          color={value === 'income' ? '#22C55E' : '#64748B'}
        />
        <Text style={[s.optionText, value === 'income' && s.incomeTextActive]}>
          Entrée
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[s.option, value === 'expense' && s.expenseActive]}
        onPress={() => onChange('expense')}
        activeOpacity={0.7}
      >
        <Ionicons
          name="trending-down"
          size={20}
          color={value === 'expense' ? '#EF4444' : '#64748B'}
        />
        <Text style={[s.optionText, value === 'expense' && s.expenseTextActive]}>
          Sortie
        </Text>
      </TouchableOpacity>
    </View>
  );
}
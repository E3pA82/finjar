import React from 'react';
import { View, Text, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Account } from '../../types/account';
import s from './PercentageAdjuster.styles';

interface PercentageAdjusterProps {
  percentage: string;
  onPercentageChange: (value: string) => void;
  remaining: number;
  totalUsed: number;
  needsReduction: boolean;
  percentageAccounts: Account[];
  selectedReduceAccountId: string | null;
  onSelectReduceAccount: (id: string) => void;
  error?: string;
}

export default function PercentageAdjuster({
  percentage,
  onPercentageChange,
  remaining,
  totalUsed,
  needsReduction,
  percentageAccounts,
  selectedReduceAccountId,
  onSelectReduceAccount,
  error,
}: PercentageAdjusterProps) {
  const pctValue = parseFloat(percentage) || 0;

  const amountToReduce = Math.max(0, pctValue - remaining);

  function handleStep(delta: number) {
    const current = parseFloat(percentage) || 0;
    const next = Math.max(1, Math.min(100, current + delta));
    onPercentageChange(String(next));
  }

  return (
    <View style={s.container}>
      <Text style={s.label}>Pourcentage</Text>

      {/* Input + stepper */}
      <View style={s.inputRow}>
        <View style={[s.inputWrapper, error ? s.inputError : null]}>
          <TextInput
            style={s.input}
            value={percentage}
            onChangeText={onPercentageChange}
            keyboardType="numeric"
            maxLength={3}
            placeholder="0"
            placeholderTextColor="#64748B"
          />
          <Text style={s.percentSign}>%</Text>
        </View>

        <View style={s.stepper}>
          <TouchableOpacity
            style={[s.stepBtn, pctValue >= 100 && s.stepBtnDisabled]}
            onPress={() => handleStep(5)}
            disabled={pctValue >= 100}
          >
            <Ionicons name="add" size={16} color="#F8FAFC" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.stepBtn, pctValue <= 1 && s.stepBtnDisabled]}
            onPress={() => handleStep(-5)}
            disabled={pctValue <= 1}
          >
            <Ionicons name="remove" size={16} color="#F8FAFC" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Barre restant */}
      <View style={s.remainingBar}>
        <Ionicons
          name="pie-chart-outline"
          size={18}
          color={remaining > 0 ? '#22C55E' : remaining === 0 ? '#F59E0B' : '#EF4444'}
          style={{ marginRight: 8 }}
        />
        <Text
          style={[
            s.remainingText,
            remaining > 0 ? s.remainingOk : remaining === 0 ? s.remainingWarning : s.remainingDanger,
          ]}
        >
          {remaining > 0
            ? `${remaining}% disponible (${totalUsed}% utilisé)`
            : remaining === 0
              ? `100% utilisé — réduction requise`
              : `Dépassement de ${Math.abs(remaining)}%`}
        </Text>
      </View>

      {/* Section réduction */}
      {needsReduction && percentageAccounts.length > 0 ? (
        <View style={s.reduceSection}>
          <View style={s.reduceTitleRow}>
            <Ionicons name="warning" size={16} color="#F59E0B" />
            <Text style={s.reduceTitleText}>
              Réduire {amountToReduce}% depuis un compte :
            </Text>
          </View>

          {percentageAccounts.map((account) => {
            const isSelected = selectedReduceAccountId === account.id;
            const newPct = account.percentage - amountToReduce;
            const canReduce = newPct >= 0;

            return (
              <TouchableOpacity
                key={account.id}
                style={[
                  s.reduceItem,
                  isSelected && s.reduceItemActive,
                  !canReduce && { opacity: 0.4 },
                ]}
                onPress={() => canReduce && onSelectReduceAccount(account.id)}
                disabled={!canReduce}
                activeOpacity={0.7}
              >
                <View style={[s.reduceItemDot, { backgroundColor: account.color }]} />
                <Text style={s.reduceItemName}>{account.name}</Text>
                <Text style={s.reduceItemPct}>{account.percentage}%</Text>
                {isSelected && canReduce ? (
                  <Text style={s.previewText}>→ {newPct}%</Text>
                ) : !canReduce ? (
                  <Text style={{ color: '#EF4444', fontSize: 11 }}>Insuffisant</Text>
                ) : null}
              </TouchableOpacity>
            );
          })}
        </View>
      ) : null}

      {error ? <Text style={s.errorText}>{error}</Text> : null}
    </View>
  );
}
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Keyboard,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { TransactionType } from '../../types/transaction';
import { useTransactions } from '../../hooks/useTransactions';
import { useAccounts } from '../../hooks/useAccounts';
import { useCurrency } from '../../context/CurrencyContext';
import { validateTransactionForm } from '../../utils/validators';
import { formatDate, getTodayDateString } from '../../utils/formatters';
import {
  TransactionTypeToggle,
  AccountPicker,
  AutoAllocateToggle,
} from '../../components/transactions';
import s from './NewTransactionScreen.styles';

export default function NewTransactionScreen() {
  const navigation = useNavigation();
  const { createIncome, createExpense } = useTransactions();
  const { accounts, percentageAccounts } = useAccounts();
  const { currency } = useCurrency();

  // Form
  const [type, setType] = useState<TransactionType>('income');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date());
  const [dateString, setDateString] = useState(getTodayDateString());
  const [accountId, setAccountId] = useState<string | null>(null);
  const [autoAllocate, setAutoAllocate] = useState(true);

  // Date picker
  const [showDatePicker, setShowDatePicker] = useState(false);

  // UI
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState('');

  // Computed
  const parsedAmount = parseFloat(amount) || 0;
  const selectedAccount = accounts.find((a) => a.id === accountId);
  const showWarning =
    type === 'expense' &&
    selectedAccount &&
    parsedAmount > selectedAccount.balance;

  function resetForm() {
    setType('income');
    setAmount('');
    setReason('');
    setDescription('');
    setDate(new Date());
    setDateString(getTodayDateString());
    setAccountId(null);
    setAutoAllocate(true);
    setShowDatePicker(false);
    setErrors({});
    setGlobalError('');
  }

  // Reset le formulaire chaque fois qu'on arrive sur l'écran
  useFocusEffect(
    React.useCallback(() => {
      resetForm();
    }, [])
  );

  function clearFieldError(field: string) {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (globalError) setGlobalError('');
  }

  function handleTypeChange(newType: TransactionType) {
    setType(newType);
    setAccountId(null);
    setAutoAllocate(newType === 'income');
    setErrors({});
    setGlobalError('');
  }

  function handleDateChange(_: any, selectedDate?: Date) {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
      setDateString(selectedDate.toISOString().split('T')[0]);
      clearFieldError('date');
    }
  }

  async function handleSave() {
    Keyboard.dismiss();
    setGlobalError('');

    const shouldAutoAllocate = type === 'income' && autoAllocate;

    const validation = validateTransactionForm({
      type,
      amount,
      reason,
      description,
      date: dateString,
      accountId: accountId ?? undefined,
      autoAllocate: shouldAutoAllocate,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsLoading(true);

    try {
      if (type === 'income') {
        await createIncome(
          parsedAmount,
          reason.trim(),
          dateString,
          shouldAutoAllocate,
          accountId ?? undefined,
          description.trim() || undefined
        );
      } else {
        await createExpense(
          accountId!,
          parsedAmount,
          reason.trim(),
          dateString,
          description.trim() || undefined
        );
      }

      resetForm();
      navigation.goBack();
    } catch (error: any) {
      setGlobalError(error.message || 'Erreur lors de l\'enregistrement');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <View style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <Text style={s.headerTitle}>Nouvelle transaction</Text>
        <TouchableOpacity
          style={s.closeBtn}
          onPress={() => { resetForm(); navigation.goBack(); }}
        >
          <Ionicons name="close" size={22} color="#F8FAFC" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={s.scrollContent}
        keyboardShouldPersistTaps="always"
        showsVerticalScrollIndicator={false}
      >
        {/* Erreur globale */}
        {globalError ? (
          <View style={s.errorBanner}>
            <Ionicons name="alert-circle" size={20} color="#EF4444" />
            <Text style={s.errorBannerText}>{globalError}</Text>
          </View>
        ) : null}

        {/* Type */}
        <View style={s.section}>
          <TransactionTypeToggle value={type} onChange={handleTypeChange} />
        </View>

        {/* Montant */}
        <View style={[s.amountCard, errors.amount ? s.amountError : null]}>
          <Text style={s.amountLabel}>Montant</Text>
          <View style={s.amountRow}>
            <TextInput
              style={[
                s.amountInput,
                type === 'income' ? s.amountInputIncome : s.amountInputExpense,
              ]}
              value={amount}
              onChangeText={(t) => {
                const cleaned = t.replace(/[^0-9.]/g, '');
                setAmount(cleaned);
                clearFieldError('amount');
              }}
              placeholder="0"
              placeholderTextColor="#64748B"
              keyboardType="numeric"
              maxLength={12}
            />
            <Text style={s.currencyLabel}>{currency.symbol}</Text>
          </View>
        </View>
        {errors.amount ? <Text style={s.fieldError}>{errors.amount}</Text> : null}

        {/* Raison */}
        <View style={s.section}>
          <Text style={s.label}>Raison</Text>
          <View style={[s.inputRow, errors.reason ? s.inputError : null]}>
            <Ionicons
              name="document-text-outline"
              size={20}
              color="#64748B"
              style={s.inputIcon}
            />
            <TextInput
              style={s.input}
              placeholder="Ex: Salaire, Courses, Loyer..."
              placeholderTextColor="#64748B"
              value={reason}
              onChangeText={(t) => { setReason(t); clearFieldError('reason'); }}
              maxLength={100}
            />
          </View>
          {errors.reason ? <Text style={s.fieldError}>{errors.reason}</Text> : null}
        </View>

        {/* Description */}
        <View style={s.section}>
          <Text style={s.label}>Description (optionnel)</Text>
          <TextInput
            style={s.textArea}
            placeholder="Détails supplémentaires..."
            placeholderTextColor="#64748B"
            value={description}
            onChangeText={setDescription}
            multiline
            maxLength={500}
            numberOfLines={3}
          />
        </View>

        {/* Date */}
        <View style={s.section}>
          <Text style={s.label}>Date</Text>
          <TouchableOpacity
            style={s.dateBtn}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons name="calendar-outline" size={20} color="#64748B" />
            <Text style={s.dateText}>{formatDate(dateString, 'long')}</Text>
            <Ionicons name="chevron-down" size={18} color="#64748B" />
          </TouchableOpacity>

          {showDatePicker ? (
            <DateTimePicker
              value={date}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleDateChange}
              maximumDate={new Date()}
              themeVariant="dark"
            />
          ) : null}

          {errors.date ? <Text style={s.fieldError}>{errors.date}</Text> : null}
        </View>

        {/* Compte / Auto-allocation */}
        {type === 'income' ? (
          <View style={s.section}>
            <Text style={s.label}>Destination</Text>
            <AutoAllocateToggle
              enabled={autoAllocate}
              onToggle={(val) => {
                setAutoAllocate(val);
                if (val) setAccountId(null);
                clearFieldError('accountId');
              }}
              amount={parsedAmount}
              percentageAccounts={percentageAccounts}
            />

            {!autoAllocate ? (
              <View style={{ marginTop: 12 }}>
                <AccountPicker
                  accounts={accounts}
                  selectedId={accountId}
                  onSelect={(id) => { setAccountId(id); clearFieldError('accountId'); }}
                  error={errors.accountId}
                  label="Choisir le compte"
                />
                {errors.accountId ? (
                  <Text style={s.fieldError}>{errors.accountId}</Text>
                ) : null}
              </View>
            ) : null}
          </View>
        ) : (
          <View style={s.section}>
            <Text style={s.label}>Depuis quel compte ?</Text>
            <AccountPicker
              accounts={accounts}
              selectedId={accountId}
              onSelect={(id) => { setAccountId(id); clearFieldError('accountId'); }}
              error={errors.accountId}
              label="Compte à débiter"
            />
            {errors.accountId ? (
              <Text style={s.fieldError}>{errors.accountId}</Text>
            ) : null}

            {showWarning ? (
              <View style={s.warningRow}>
                <Ionicons name="warning-outline" size={20} color="#F59E0B" />
                <Text style={s.warningText}>
                  Le montant dépasse le solde de "{selectedAccount?.name}" (
                  {currency.symbol} {selectedAccount?.balance.toLocaleString()}).
                  La transaction sera quand même enregistrée.
                </Text>
              </View>
            ) : null}
          </View>
        )}

        {/* Boutons */}
        <View style={s.btnRow}>
          <TouchableOpacity
            style={s.cancelBtn}
            onPress={() => { resetForm(); navigation.goBack(); }}
            disabled={isLoading}
          >
            <Text style={s.cancelBtnText}>Annuler</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              s.saveBtn,
              type === 'income' ? s.saveBtnIncome : s.saveBtnExpense,
              isLoading && s.saveBtnDisabled,
            ]}
            onPress={handleSave}
            disabled={isLoading}
            activeOpacity={0.8}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={20} color="#FFF" />
                <Text style={s.saveBtnText}>Enregistrer</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
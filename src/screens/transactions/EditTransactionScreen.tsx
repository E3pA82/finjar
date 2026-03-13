import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Keyboard,
  Platform,
  Modal,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { RootScreenProps } from '../../navigation/types';
import { Transaction } from '../../types/transaction';
import { useTransactions } from '../../hooks/useTransactions';
import { useAccounts } from '../../hooks/useAccounts';
import { useCurrency } from '../../context/CurrencyContext';
import { validateTransactionForm } from '../../utils/validators';
import { formatDate } from '../../utils/formatters';
import { getTransactionById } from '../../database/repositories/transactionRepository';
import {
  TransactionTypeToggle,
  AccountPicker,
} from '../../components/transactions';
import s from './EditTransactionScreen.styles';

export default function EditTransactionScreen({
  route,
  navigation,
}: RootScreenProps<'EditTransaction'>) {
  const { transactionId } = route.params;
  const { edit } = useTransactions();
  const { accounts } = useAccounts();
  const { currency } = useCurrency();

  // Original transaction
  const [original, setOriginal] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);

  // Form
  const [type, setType] = useState<'income' | 'expense'>('income');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date());
  const [dateString, setDateString] = useState('');
  const [accountId, setAccountId] = useState<string | null>(null);

  // Date picker
  const [showDatePicker, setShowDatePicker] = useState(false);

  // UI
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState('');

  // Confirm type change modal
  const [showTypeChangeModal, setShowTypeChangeModal] = useState(false);
  const [pendingType, setPendingType] = useState<'income' | 'expense' | null>(null);

  const isAutoParent = original?.is_auto_allocated === 1 && !original?.parent_transaction_id;

  // Load transaction
  const loadTransaction = useCallback(async () => {
    try {
      const trans = await getTransactionById(transactionId);
      if (trans) {
        setOriginal(trans);
        setType(trans.type);
        setAmount(String(trans.amount));
        setReason(trans.reason);
        setDescription(trans.description || '');
        setDateString(trans.date);
        setDate(new Date(trans.date));
        setAccountId(trans.account_id);
      }
    } catch (error) {
      console.error('[EditTransaction] Load failed:', error);
    } finally {
      setLoading(false);
    }
  }, [transactionId]);

  useEffect(() => {
    loadTransaction();
  }, [loadTransaction]);

  function clearFieldError(field: string) {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (globalError) setGlobalError('');
  }

  function handleTypeChange(newType: 'income' | 'expense') {
    if (original && newType !== original.type) {
      setPendingType(newType);
      setShowTypeChangeModal(true);
    } else {
      setType(newType);
    }
  }

  function confirmTypeChange() {
    if (pendingType) {
      setType(pendingType);
      if (!isAutoParent) {
        setAccountId(null);
      }
    }
    setPendingType(null);
    setShowTypeChangeModal(false);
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

    if (!original) return;

    const parsedAmount = parseFloat(amount) || 0;

    // Pour les auto-allouées, on ne valide que montant, raison, date
    if (isAutoParent) {
      if (parsedAmount <= 0) {
        setErrors({ amount: 'Le montant doit être positif' });
        return;
      }
      if (!reason.trim()) {
        setErrors({ reason: 'La raison est requise' });
        return;
      }
    } else {
      const validation = validateTransactionForm({
        type,
        amount,
        reason,
        description,
        date: dateString,
        accountId: accountId ?? undefined,
        autoAllocate: false,
      });

      if (!validation.valid) {
        setErrors(validation.errors);
        return;
      }
    }

    setErrors({});
    setIsLoading(true);

    try {
      const updateData: any = {};

      if (parsedAmount !== original.amount) {
        updateData.amount = parsedAmount;
      }
      if (reason.trim() !== original.reason) {
        updateData.reason = reason.trim();
      }
      if (description.trim() !== (original.description || '')) {
        updateData.description = description.trim();
      }
      if (dateString !== original.date) {
        updateData.date = dateString;
      }

      if (!isAutoParent) {
        if (type !== original.type) {
          updateData.type = type;
        }
        if (accountId && accountId !== original.account_id) {
          updateData.account_id = accountId;
        }
      }

      // Vérifier qu'il y a des changements
      if (Object.keys(updateData).length === 0) {
        navigation.goBack();
        return;
      }

      await edit(original.id, updateData);
      navigation.goBack();
    } catch (error: any) {
      setGlobalError(error.message || 'Erreur lors de la modification');
    } finally {
      setIsLoading(false);
    }
  }

  // Computed
  const parsedAmount = parseFloat(amount) || 0;
  const selectedAccount = accounts.find((a) => a.id === accountId);
  const showWarning =
    type === 'expense' &&
    selectedAccount &&
    parsedAmount > selectedAccount.balance;

  if (loading) {
    return (
      <View style={s.centered}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  if (!original) {
    return (
      <View style={s.centered}>
        <Ionicons name="alert-circle-outline" size={48} color="#64748B" />
        <Text style={{ color: '#94A3B8', marginTop: 12, fontSize: 16 }}>
          Transaction non trouvée
        </Text>
        <TouchableOpacity style={{ marginTop: 20 }} onPress={() => navigation.goBack()}>
          <Text style={{ color: '#6366F1', fontSize: 16, fontWeight: '600' }}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#F8FAFC" />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Modifier la transaction</Text>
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

        {/* Info auto-alloué */}
        {isAutoParent ? (
          <View style={s.autoInfoCard}>
            <View style={s.autoInfoRow}>
              <Ionicons name="git-branch-outline" size={18} color="#818CF8" />
              <Text style={s.autoInfoTitle}>Transaction auto-allouée</Text>
            </View>
            <Text style={s.autoInfoDesc}>
              Modifier le montant recalculera proportionnellement toutes les sous-transactions. Le type et le compte ne peuvent pas être changés.
            </Text>
          </View>
        ) : null}

        {/* Type — désactivé pour auto-alloué */}
        {!isAutoParent ? (
          <View style={s.section}>
            <TransactionTypeToggle value={type} onChange={handleTypeChange} />
          </View>
        ) : null}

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
            <Ionicons name="document-text-outline" size={20} color="#64748B" style={s.inputIcon} />
            <TextInput
              style={s.input}
              placeholder="Raison de la transaction"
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
          <TouchableOpacity style={s.dateBtn} onPress={() => setShowDatePicker(true)}>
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

        {/* Compte — désactivé pour auto-alloué */}
        {!isAutoParent ? (
          <View style={s.section}>
            <Text style={s.label}>
              {type === 'income' ? 'Compte destination' : 'Compte à débiter'}
            </Text>
            <AccountPicker
              accounts={accounts}
              selectedId={accountId}
              onSelect={(id) => { setAccountId(id); clearFieldError('accountId'); }}
              error={errors.accountId}
            />
            {errors.accountId ? <Text style={s.fieldError}>{errors.accountId}</Text> : null}

            {showWarning ? (
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: 'rgba(245,158,11,0.1)',
                borderRadius: 10,
                borderWidth: 1,
                borderColor: 'rgba(245,158,11,0.3)',
                padding: 12,
                marginTop: 8,
              }}>
                <Ionicons name="warning-outline" size={20} color="#F59E0B" />
                <Text style={{ flex: 1, color: '#F59E0B', fontSize: 13, marginLeft: 8, lineHeight: 18 }}>
                  Le montant dépasse le solde du compte.
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {/* Boutons */}
        <View style={s.btnRow}>
          <TouchableOpacity
            style={s.cancelBtn}
            onPress={() => navigation.goBack()}
            disabled={isLoading}
          >
            <Text style={s.cancelBtnText}>Annuler</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[s.saveBtn, isLoading && s.saveBtnDisabled]}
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

      {/* Modal confirmation changement de type */}
      <Modal
        visible={showTypeChangeModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowTypeChangeModal(false)}
      >
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            <Text style={s.modalTitle}>Changer le type ?</Text>
            <Text style={s.modalDesc}>
              Vous allez changer cette transaction de "{original.type === 'income' ? 'Entrée' : 'Sortie'}" 
              à "{pendingType === 'income' ? 'Entrée' : 'Sortie'}". 
              Les soldes des comptes seront recalculés en conséquence.
            </Text>

            <View style={s.modalBtnRow}>
              <TouchableOpacity
                style={s.modalCancelBtn}
                onPress={() => {
                  setPendingType(null);
                  setShowTypeChangeModal(false);
                }}
              >
                <Text style={s.modalCancelText}>Annuler</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={s.modalConfirmBtn}
                onPress={confirmTypeChange}
              >
                <Text style={s.modalConfirmText}>Confirmer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
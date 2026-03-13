import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { AccountType } from '../../types/account';
import { useAccounts } from '../../hooks/useAccounts';
import { validateAccountForm } from '../../utils/validators';
import { ACCOUNT_COLORS } from '../../utils/constants';
import {
  AccountTypeSelector,
  PercentageAdjuster,
  AccountIconPicker,
} from '../../components/accounts';
import s from './CreateAccountScreen.styles';

export default function CreateAccountScreen() {
  const navigation = useNavigation();
  const {
    percentageAccounts,
    accountSummary,
    createPercentage,
    createUnrelated,
  } = useAccounts();

  // Form state
  const [accountType, setAccountType] = useState<AccountType>('percentage');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedIcon, setSelectedIcon] = useState<string>('wallet');
  const [selectedColor, setSelectedColor] = useState<string>(ACCOUNT_COLORS[0]);
  const [percentage, setPercentage] = useState('');
  const [reduceFromId, setReduceFromId] = useState<string | null>(null);

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState('');

  // Computed
  const totalUsed = accountSummary?.totalPercentage ?? 0;
  const remaining = 100 - totalUsed;
  const pctValue = parseFloat(percentage) || 0;
  const needsReduction = accountType === 'percentage' && pctValue > remaining;

  // Pick next available color
  useEffect(() => {
    const usedColors = percentageAccounts.map((a) => a.color);
    const available = ACCOUNT_COLORS.find((c) => !usedColors.includes(c));
    if (available) {
      setSelectedColor(available);
    }
  }, [percentageAccounts]);

  function clearFieldError(field: string) {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (globalError) setGlobalError('');
  }

  async function handleCreate() {
    Keyboard.dismiss();
    setGlobalError('');

    // Validation
    const validation = validateAccountForm({
      name,
      type: accountType,
      percentage: accountType === 'percentage' ? pctValue : undefined,
      description,
      currentTotalPercentage: totalUsed,
      reduceFromAccountId: reduceFromId ?? undefined,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    // Extra validation for percentage
    if (accountType === 'percentage') {
      if (pctValue <= 0) {
        setErrors({ percentage: 'Le pourcentage doit être supérieur à 0' });
        return;
      }
      if (needsReduction && !reduceFromId) {
        setErrors({ reduceFromAccountId: 'Sélectionnez un compte à réduire' });
        return;
      }
    }

    setErrors({});
    setIsLoading(true);

    try {
      if (accountType === 'percentage') {
        await createPercentage(
          name.trim(),
          pctValue,
          reduceFromId ?? undefined,
          selectedIcon,
          selectedColor,
          description.trim() || undefined
        );
      } else {
        await createUnrelated(
          name.trim(),
          selectedIcon,
          selectedColor,
          description.trim() || undefined
        );
      }

      navigation.goBack();
    } catch (error: any) {
      setGlobalError(error.message || 'Erreur lors de la création');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <View style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity
          style={s.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={22} color="#F8FAFC" />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Nouveau compte</Text>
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

        {/* Type de compte */}
        <View style={s.section}>
          <Text style={s.label}>Type de compte</Text>
          <AccountTypeSelector
            value={accountType}
            onChange={(type) => {
              setAccountType(type);
              setPercentage('');
              setReduceFromId(null);
              setErrors({});
            }}
          />
        </View>

        {/* Nom */}
        <View style={s.section}>
          <Text style={s.label}>Nom du compte</Text>
          <View style={[s.inputRow, errors.name ? s.inputError : null]}>
            <Ionicons name="create-outline" size={20} color="#64748B" style={s.icon} />
            <TextInput
              style={s.input}
              placeholder="Ex: Épargne Vacances"
              placeholderTextColor="#64748B"
              value={name}
              onChangeText={(t) => { setName(t); clearFieldError('name'); }}
              maxLength={50}
              autoCorrect={false}
            />
          </View>
          {errors.name ? <Text style={s.fieldError}>{errors.name}</Text> : null}
        </View>

        {/* Description */}
        <View style={s.section}>
          <Text style={s.label}>Description (optionnel)</Text>
          <TextInput
            style={[s.textArea, errors.description ? s.inputError : null]}
            placeholder="À quoi sert ce compte ?"
            placeholderTextColor="#64748B"
            value={description}
            onChangeText={(t) => { setDescription(t); clearFieldError('description'); }}
            multiline
            maxLength={200}
            numberOfLines={3}
          />
          <Text style={s.charCount}>{description.length}/200</Text>
          {errors.description ? <Text style={s.fieldError}>{errors.description}</Text> : null}
        </View>

        {/* Pourcentage (si type = percentage) */}
        {accountType === 'percentage' ? (
          <View style={s.section}>
            <PercentageAdjuster
              percentage={percentage}
              onPercentageChange={(val) => {
                setPercentage(val);
                clearFieldError('percentage');
                clearFieldError('reduceFromAccountId');
                setReduceFromId(null);
              }}
              remaining={remaining}
              totalUsed={totalUsed}
              needsReduction={needsReduction}
              percentageAccounts={percentageAccounts}
              selectedReduceAccountId={reduceFromId}
              onSelectReduceAccount={(id) => {
                setReduceFromId(id);
                clearFieldError('reduceFromAccountId');
              }}
              error={errors.percentage || errors.reduceFromAccountId}
            />
          </View>
        ) : null}

        {/* Icône et couleur */}
        <View style={s.section}>
          <Text style={s.label}>Apparence</Text>
          <AccountIconPicker
            selectedIcon={selectedIcon}
            selectedColor={selectedColor}
            onIconChange={setSelectedIcon}
            onColorChange={setSelectedColor}
          />
        </View>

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
            style={[s.createBtn, isLoading && s.createBtnDisabled]}
            onPress={handleCreate}
            disabled={isLoading}
            activeOpacity={0.8}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={20} color="#FFF" />
                <Text style={s.createBtnText}>Créer le compte</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
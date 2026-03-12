import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Keyboard,
  Modal,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthScreenProps } from '../../navigation/types';
import { useAuth } from '../../context/AuthContext';
import { validateRegisterForm } from '../../utils/validators';
import { CURRENCIES } from '../../utils/currencies';
import { Currency } from '../../types/currency';

export default function RegisterScreen({ navigation }: AuthScreenProps<'Register'>) {
  const { register } = useAuth();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>(CURRENCIES[0]);
  const [createHarvEker, setCreateHarvEker] = useState(true);
  const [showCurrencyModal, setShowCurrencyModal] = useState(false);
  const [currencySearch, setCurrencySearch] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState('');

  async function handleRegister() {
    Keyboard.dismiss();
    setGlobalError('');

    const validation = validateRegisterForm({
      username,
      email,
      password,
      confirmPassword,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsLoading(true);

    try {
      await register(username, email, password, selectedCurrency.code, createHarvEker);
    } catch (error: any) {
      setGlobalError(error.message || "Erreur lors de l'inscription");
    } finally {
      setIsLoading(false);
    }
  }

  function clearFieldError(field: string) {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (globalError) setGlobalError('');
  }

  const filteredCurrencies = currencySearch.trim()
    ? CURRENCIES.filter(
        (c) =>
          c.code.toLowerCase().includes(currencySearch.toLowerCase()) ||
          c.name.toLowerCase().includes(currencySearch.toLowerCase())
      )
    : CURRENCIES;

  return (
    <View style={s.container}>
      <ScrollView
        contentContainerStyle={s.scroll}
        keyboardShouldPersistTaps="always"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity
            style={s.backBtn}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#F8FAFC" />
          </TouchableOpacity>
          <Text style={s.title}>Créer un compte</Text>
          <Text style={s.subtitle}>Commencez à gérer vos finances</Text>
        </View>

        {/* Erreur globale */}
        {globalError ? (
          <View style={s.globalError}>
            <Ionicons name="alert-circle" size={20} color="#EF4444" />
            <Text style={s.globalErrorText}>{globalError}</Text>
          </View>
        ) : null}

        {/* Nom d'utilisateur */}
        <Text style={s.label}>Nom d'utilisateur</Text>
        <View style={[s.inputRow, errors.username ? s.inputError : null]}>
          <Ionicons name="person-outline" size={20} color="#64748B" style={s.icon} />
          <TextInput
            style={s.input}
            placeholder="Votre nom"
            placeholderTextColor="#64748B"
            value={username}
            onChangeText={(t) => { setUsername(t); clearFieldError('username'); }}
            autoCapitalize="words"
            autoCorrect={false}
          />
        </View>
        {errors.username ? <Text style={s.fieldError}>{errors.username}</Text> : null}

        {/* Email */}
        <Text style={s.label}>Email</Text>
        <View style={[s.inputRow, errors.email ? s.inputError : null]}>
          <Ionicons name="mail-outline" size={20} color="#64748B" style={s.icon} />
          <TextInput
            style={s.input}
            placeholder="votre@email.com"
            placeholderTextColor="#64748B"
            value={email}
            onChangeText={(t) => { setEmail(t); clearFieldError('email'); }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
        {errors.email ? <Text style={s.fieldError}>{errors.email}</Text> : null}

        {/* Mot de passe */}
        <Text style={s.label}>Mot de passe</Text>
        <View style={[s.inputRow, errors.password ? s.inputError : null]}>
          <Ionicons name="lock-closed-outline" size={20} color="#64748B" style={s.icon} />
          <TextInput
            style={s.input}
            placeholder="Min. 6 caractères"
            placeholderTextColor="#64748B"
            value={password}
            onChangeText={(t) => { setPassword(t); clearFieldError('password'); }}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={s.eyeBtn}>
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color="#64748B"
            />
          </TouchableOpacity>
        </View>
        {errors.password ? <Text style={s.fieldError}>{errors.password}</Text> : null}

        {/* Confirmer mot de passe */}
        <Text style={s.label}>Confirmer le mot de passe</Text>
        <View style={[s.inputRow, errors.confirmPassword ? s.inputError : null]}>
          <Ionicons name="lock-closed-outline" size={20} color="#64748B" style={s.icon} />
          <TextInput
            style={s.input}
            placeholder="Retapez le mot de passe"
            placeholderTextColor="#64748B"
            value={confirmPassword}
            onChangeText={(t) => { setConfirmPassword(t); clearFieldError('confirmPassword'); }}
            secureTextEntry={!showConfirm}
            autoCapitalize="none"
          />
          <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)} style={s.eyeBtn}>
            <Ionicons
              name={showConfirm ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color="#64748B"
            />
          </TouchableOpacity>
        </View>
        {errors.confirmPassword ? <Text style={s.fieldError}>{errors.confirmPassword}</Text> : null}

        {/* Sélecteur de devise */}
        <Text style={s.label}>Devise par défaut</Text>
        <TouchableOpacity
          style={s.currencySelector}
          onPress={() => setShowCurrencyModal(true)}
        >
          <Ionicons name="cash-outline" size={20} color="#64748B" style={s.icon} />
          <Text style={s.currencyText}>
            {selectedCurrency.code} — {selectedCurrency.name} ({selectedCurrency.symbol})
          </Text>
          <Ionicons name="chevron-down" size={18} color="#64748B" />
        </TouchableOpacity>

        {/* Checkbox Harv Eker */}
        <TouchableOpacity
          style={s.checkboxRow}
          onPress={() => setCreateHarvEker(!createHarvEker)}
          activeOpacity={0.7}
        >
          <View style={[s.checkbox, createHarvEker && s.checkboxChecked]}>
            {createHarvEker ? (
              <Ionicons name="checkmark" size={16} color="#FFF" />
            ) : null}
          </View>
          <View style={s.checkboxTextContainer}>
            <Text style={s.checkboxLabel}>Créer les comptes Harv Eker</Text>
            <Text style={s.checkboxDesc}>
              NEC 55%, FFA 10%, LTSS 10%, EDU 10%, PLAY 10%, GIVE 5%
            </Text>
          </View>
        </TouchableOpacity>

        {/* Bouton */}
        <TouchableOpacity
          style={[s.btn, isLoading && { opacity: 0.6 }]}
          onPress={handleRegister}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={s.btnText}>S'inscrire</Text>
          )}
        </TouchableOpacity>

        {/* Footer */}
        <TouchableOpacity
          style={s.footer}
          onPress={() => navigation.navigate('Login')}
          disabled={isLoading}
        >
          <Text style={s.footerText}>
            Déjà un compte ? <Text style={s.footerLink}>Se connecter</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Modal devise */}
      <Modal
        visible={showCurrencyModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCurrencyModal(false)}
      >
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            {/* Header modal */}
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Sélectionner une devise</Text>
              <TouchableOpacity onPress={() => setShowCurrencyModal(false)}>
                <Ionicons name="close" size={24} color="#F8FAFC" />
              </TouchableOpacity>
            </View>

            {/* Recherche */}
            <View style={s.searchRow}>
              <Ionicons name="search" size={18} color="#64748B" />
              <TextInput
                style={s.searchInput}
                placeholder="Rechercher..."
                placeholderTextColor="#64748B"
                value={currencySearch}
                onChangeText={setCurrencySearch}
                autoCorrect={false}
              />
              {currencySearch ? (
                <TouchableOpacity onPress={() => setCurrencySearch('')}>
                  <Ionicons name="close-circle" size={18} color="#64748B" />
                </TouchableOpacity>
              ) : null}
            </View>

            {/* Liste */}
            <FlatList
              data={filteredCurrencies}
              keyExtractor={(item) => item.code}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    s.currencyItem,
                    selectedCurrency.code === item.code && s.currencyItemActive,
                  ]}
                  onPress={() => {
                    setSelectedCurrency(item);
                    setShowCurrencyModal(false);
                    setCurrencySearch('');
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={s.currencyItemCode}>{item.code}</Text>
                    <Text style={s.currencyItemName}>{item.name}</Text>
                  </View>
                  <Text style={s.currencyItemSymbol}>{item.symbol}</Text>
                  {selectedCurrency.code === item.code ? (
                    <Ionicons
                      name="checkmark-circle"
                      size={22}
                      color="#6366F1"
                      style={{ marginLeft: 8 }}
                    />
                  ) : null}
                </TouchableOpacity>
              )}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  scroll: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 32,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
  },
  label: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 14,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 14,
    height: 50,
  },
  inputError: {
    borderColor: '#EF4444',
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 16,
    height: '100%',
  },
  eyeBtn: {
    padding: 4,
    marginLeft: 4,
  },
  fieldError: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  globalError: {
    backgroundColor: 'rgba(239,68,68,0.1)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.3)',
    padding: 14,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  globalErrorText: {
    flex: 1,
    color: '#EF4444',
    fontSize: 14,
    marginLeft: 8,
  },
  currencySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 14,
    height: 50,
  },
  currencyText: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 15,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 20,
    marginBottom: 8,
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#64748B',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  checkboxTextContainer: {
    flex: 1,
  },
  checkboxLabel: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  checkboxDesc: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 18,
  },
  btn: {
    backgroundColor: '#6366F1',
    borderRadius: 10,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  btnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  footer: {
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    color: '#64748B',
    fontSize: 14,
  },
  footerLink: {
    color: '#6366F1',
    fontWeight: '600',
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1E293B',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '70%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    marginHorizontal: 20,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 42,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 15,
    marginLeft: 8,
    height: '100%',
  },
  currencyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  currencyItemActive: {
    backgroundColor: 'rgba(99,102,241,0.1)',
  },
  currencyItemCode: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  currencyItemName: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 2,
  },
  currencyItemSymbol: {
    fontSize: 18,
    color: '#64748B',
    fontWeight: '600',
    marginLeft: 12,
  },
});
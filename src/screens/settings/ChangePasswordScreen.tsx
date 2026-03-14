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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';

export default function ChangePasswordScreen() {
  const navigation = useNavigation();
  const { changePassword } = useAuth();

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState('');
  const [success, setSuccess] = useState(false);

  // Password strength
  function getStrength(pw: string): { level: number; label: string; color: string } {
    if (pw.length === 0) return { level: 0, label: '', color: '#334155' };
    if (pw.length < 6) return { level: 1, label: 'Trop court', color: '#EF4444' };
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;

    if (score <= 1) return { level: 2, label: 'Faible', color: '#F59E0B' };
    if (score === 2) return { level: 3, label: 'Moyen', color: '#0EA5E9' };
    return { level: 4, label: 'Fort', color: '#22C55E' };
  }

  const strength = getStrength(newPw);

  async function handleSubmit() {
    Keyboard.dismiss();
    setGlobalError('');
    setSuccess(false);
    const errs: Record<string, string> = {};

    if (!currentPw) errs.currentPw = 'Mot de passe actuel requis';
    if (newPw.length < 6) errs.newPw = 'Min. 6 caractères';
    if (newPw !== confirmPw) errs.confirmPw = 'Les mots de passe ne correspondent pas';
    if (newPw === currentPw && newPw.length > 0) errs.newPw = 'Le nouveau mot de passe doit être différent';

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setErrors({});
    setIsLoading(true);

    try {
      await changePassword(currentPw, newPw);
      setSuccess(true);
      setCurrentPw('');
      setNewPw('');
      setConfirmPw('');
      setTimeout(() => navigation.goBack(), 1500);
    } catch (error: any) {
      setGlobalError(error.message || 'Erreur lors du changement');
    } finally {
      setIsLoading(false);
    }
  }

  function clearError(field: string) {
    if (errors[field]) setErrors((p) => ({ ...p, [field]: '' }));
    if (globalError) setGlobalError('');
  }

  return (
    <View style={st.container}>
      <View style={st.header}>
        <TouchableOpacity style={st.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#F8FAFC" />
        </TouchableOpacity>
        <Text style={st.headerTitle}>Changer le mot de passe</Text>
      </View>

      <ScrollView
        contentContainerStyle={st.scroll}
        keyboardShouldPersistTaps="always"
        showsVerticalScrollIndicator={false}
      >
        {/* Success */}
        {success ? (
          <View style={st.successBanner}>
            <Ionicons name="checkmark-circle" size={20} color="#22C55E" />
            <Text style={st.successText}>Mot de passe mis à jour !</Text>
          </View>
        ) : null}

        {/* Global error */}
        {globalError ? (
          <View style={st.errorBanner}>
            <Ionicons name="alert-circle" size={20} color="#EF4444" />
            <Text style={st.errorBannerText}>{globalError}</Text>
          </View>
        ) : null}

        {/* Current */}
        <Text style={st.label}>Mot de passe actuel</Text>
        <View style={[st.inputRow, errors.currentPw ? st.inputError : null]}>
          <Ionicons name="lock-closed-outline" size={20} color="#64748B" style={st.icon} />
          <TextInput
            style={st.input}
            placeholder="Mot de passe actuel"
            placeholderTextColor="#64748B"
            value={currentPw}
            onChangeText={(t) => { setCurrentPw(t); clearError('currentPw'); }}
            secureTextEntry={!showCurrent}
            autoCapitalize="none"
          />
          <TouchableOpacity onPress={() => setShowCurrent(!showCurrent)}>
            <Ionicons name={showCurrent ? 'eye-off-outline' : 'eye-outline'} size={20} color="#64748B" />
          </TouchableOpacity>
        </View>
        {errors.currentPw ? <Text style={st.fieldError}>{errors.currentPw}</Text> : null}

        {/* New */}
        <Text style={st.label}>Nouveau mot de passe</Text>
        <View style={[st.inputRow, errors.newPw ? st.inputError : null]}>
          <Ionicons name="key-outline" size={20} color="#64748B" style={st.icon} />
          <TextInput
            style={st.input}
            placeholder="Min. 6 caractères"
            placeholderTextColor="#64748B"
            value={newPw}
            onChangeText={(t) => { setNewPw(t); clearError('newPw'); }}
            secureTextEntry={!showNew}
            autoCapitalize="none"
          />
          <TouchableOpacity onPress={() => setShowNew(!showNew)}>
            <Ionicons name={showNew ? 'eye-off-outline' : 'eye-outline'} size={20} color="#64748B" />
          </TouchableOpacity>
        </View>
        {errors.newPw ? <Text style={st.fieldError}>{errors.newPw}</Text> : null}

        {/* Strength */}
        {newPw.length > 0 ? (
          <View style={st.strengthRow}>
            <View style={st.strengthBars}>
              {[1, 2, 3, 4].map((level) => (
                <View
                  key={level}
                  style={[
                    st.strengthBar,
                    { backgroundColor: strength.level >= level ? strength.color : '#334155' },
                  ]}
                />
              ))}
            </View>
            <Text style={[st.strengthLabel, { color: strength.color }]}>
              {strength.label}
            </Text>
          </View>
        ) : null}

        {/* Confirm */}
        <Text style={st.label}>Confirmer le nouveau mot de passe</Text>
        <View style={[st.inputRow, errors.confirmPw ? st.inputError : null]}>
          <Ionicons name="lock-closed-outline" size={20} color="#64748B" style={st.icon} />
          <TextInput
            style={st.input}
            placeholder="Retapez le nouveau mot de passe"
            placeholderTextColor="#64748B"
            value={confirmPw}
            onChangeText={(t) => { setConfirmPw(t); clearError('confirmPw'); }}
            secureTextEntry={!showConfirm}
            autoCapitalize="none"
          />
          <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)}>
            <Ionicons name={showConfirm ? 'eye-off-outline' : 'eye-outline'} size={20} color="#64748B" />
          </TouchableOpacity>
        </View>
        {errors.confirmPw ? <Text style={st.fieldError}>{errors.confirmPw}</Text> : null}

        {/* Match indicator */}
        {confirmPw.length > 0 ? (
          <View style={st.matchRow}>
            <Ionicons
              name={newPw === confirmPw ? 'checkmark-circle' : 'close-circle'}
              size={16}
              color={newPw === confirmPw ? '#22C55E' : '#EF4444'}
            />
            <Text style={{ color: newPw === confirmPw ? '#22C55E' : '#EF4444', fontSize: 12, marginLeft: 6 }}>
              {newPw === confirmPw ? 'Les mots de passe correspondent' : 'Ne correspondent pas'}
            </Text>
          </View>
        ) : null}

        {/* Button */}
        <TouchableOpacity
          style={[st.btn, isLoading && { opacity: 0.6 }]}
          onPress={handleSubmit}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <Ionicons name="shield-checkmark" size={20} color="#FFF" />
              <Text style={st.btnText}>Mettre à jour</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 16 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#1E293B', justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#F8FAFC', flex: 1 },
  scroll: { paddingHorizontal: 24, paddingBottom: 40 },
  label: { color: '#94A3B8', fontSize: 14, fontWeight: '600', marginBottom: 6, marginTop: 16 },
  inputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1E293B', borderRadius: 10, borderWidth: 1, borderColor: '#334155', paddingHorizontal: 14, height: 50 },
  inputError: { borderColor: '#EF4444' },
  icon: { marginRight: 10 },
  input: { flex: 1, color: '#F8FAFC', fontSize: 16, height: '100%' },
  fieldError: { color: '#EF4444', fontSize: 12, marginTop: 4, marginLeft: 4 },
  strengthRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  strengthBars: { flexDirection: 'row', gap: 4, flex: 1 },
  strengthBar: { flex: 1, height: 4, borderRadius: 2 },
  strengthLabel: { fontSize: 12, fontWeight: '600', marginLeft: 10 },
  matchRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  btn: { backgroundColor: '#6366F1', borderRadius: 10, height: 50, justifyContent: 'center', alignItems: 'center', marginTop: 28, flexDirection: 'row', shadowColor: '#6366F1', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  btnText: { color: '#FFF', fontSize: 16, fontWeight: '700', marginLeft: 8 },
  successBanner: { backgroundColor: 'rgba(34,197,94,0.1)', borderRadius: 10, borderWidth: 1, borderColor: 'rgba(34,197,94,0.3)', padding: 14, flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  successText: { color: '#22C55E', fontSize: 14, fontWeight: '600', marginLeft: 8 },
  errorBanner: { backgroundColor: 'rgba(239,68,68,0.1)', borderRadius: 10, borderWidth: 1, borderColor: 'rgba(239,68,68,0.3)', padding: 14, flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  errorBannerText: { color: '#EF4444', fontSize: 14, marginLeft: 8, flex: 1 },
});
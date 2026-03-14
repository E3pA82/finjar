import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { useAuth } from '../../context/AuthContext';
import { useCurrency } from '../../context/CurrencyContext';
import { useAccounts } from '../../hooks/useAccounts';
import { getDatabase } from '../../database/connection';
import { seedHarvEkerAccounts } from '../../database/seed';
import { deleteUser } from '../../database/repositories/userRepository';
import s from './ProfileScreen.styles';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function ProfileScreen() {
  const navigation = useNavigation<Nav>();
  const { user, logout, updateProfile } = useAuth();
  const { currency } = useCurrency();
  const { refreshAll } = useAccounts();

  // Edit states
  const [editingField, setEditingField] = useState<'username' | 'email' | null>(null);
  const [editValue, setEditValue] = useState('');
  const [saving, setSaving] = useState(false);

  // Modals
  const [showResetModal, setShowResetModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [processing, setProcessing] = useState(false);

  const initials = user?.username
    ? user.username.substring(0, 2).toUpperCase()
    : '??';

  function startEdit(field: 'username' | 'email') {
    setEditingField(field);
    setEditValue(field === 'username' ? user?.username || '' : user?.email || '');
  }

  async function saveEdit() {
    if (!editingField || !editValue.trim()) return;
    setSaving(true);
    try {
      await updateProfile({
        [editingField]: editValue.trim(),
      });
      setEditingField(null);
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleResetHarvEker() {
    if (!user) return;
    setProcessing(true);
    try {
      const db = await getDatabase();
      await seedHarvEkerAccounts(db, user.id);
      await refreshAll();
      setShowResetModal(false);
      Alert.alert('Succès', 'Les comptes Harv Eker ont été recréés.');
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    } finally {
      setProcessing(false);
    }
  }

  async function handleDeleteAccount() {
    if (!user) return;
    setProcessing(true);
    try {
      await deleteUser(user.id);
      await logout();
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    } finally {
      setProcessing(false);
    }
  }

  async function handleLogout() {
    setShowLogoutModal(false);
    await logout();
  }

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Text style={s.headerTitle}>Profil & Réglages</Text>
      </View>

      <ScrollView
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar */}
        <View style={s.avatarSection}>
          <View style={s.avatar}>
            <Text style={s.avatarText}>{initials}</Text>
          </View>
          <Text style={s.avatarName}>{user?.username}</Text>
          <Text style={s.avatarEmail}>{user?.email}</Text>
        </View>

        {/* Section Profil */}
        <Text style={s.sectionTitle}>Profil</Text>
        <View style={s.sectionCard}>
          {/* Username */}
          {editingField === 'username' ? (
            <View style={[s.editRow, s.rowFirst]}>
              <View style={[s.rowIcon, { backgroundColor: 'rgba(99,102,241,0.12)' }]}>
                <Ionicons name="person" size={18} color="#6366F1" />
              </View>
              <TextInput
                style={s.editInput}
                value={editValue}
                onChangeText={setEditValue}
                autoFocus
                maxLength={30}
              />
              <TouchableOpacity style={s.editSaveBtn} onPress={saveEdit} disabled={saving}>
                {saving ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  <Text style={s.editSaveText}>OK</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={s.editCancelBtn}
                onPress={() => setEditingField(null)}
              >
                <Ionicons name="close" size={18} color="#94A3B8" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={[s.row, s.rowFirst]} onPress={() => startEdit('username')}>
              <View style={[s.rowIcon, { backgroundColor: 'rgba(99,102,241,0.12)' }]}>
                <Ionicons name="person" size={18} color="#6366F1" />
              </View>
              <View style={s.rowInfo}>
                <Text style={s.rowLabel}>Nom d'utilisateur</Text>
                <Text style={s.rowValue}>{user?.username}</Text>
              </View>
              <Ionicons name="create-outline" size={18} color="#64748B" style={s.rowChevron} />
            </TouchableOpacity>
          )}

          {/* Email */}
          {editingField === 'email' ? (
            <View style={s.editRow}>
              <View style={[s.rowIcon, { backgroundColor: 'rgba(14,165,233,0.12)' }]}>
                <Ionicons name="mail" size={18} color="#0EA5E9" />
              </View>
              <TextInput
                style={s.editInput}
                value={editValue}
                onChangeText={setEditValue}
                autoFocus
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <TouchableOpacity style={s.editSaveBtn} onPress={saveEdit} disabled={saving}>
                {saving ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  <Text style={s.editSaveText}>OK</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={s.editCancelBtn}
                onPress={() => setEditingField(null)}
              >
                <Ionicons name="close" size={18} color="#94A3B8" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={s.row} onPress={() => startEdit('email')}>
              <View style={[s.rowIcon, { backgroundColor: 'rgba(14,165,233,0.12)' }]}>
                <Ionicons name="mail" size={18} color="#0EA5E9" />
              </View>
              <View style={s.rowInfo}>
                <Text style={s.rowLabel}>Email</Text>
                <Text style={s.rowValue}>{user?.email}</Text>
              </View>
              <Ionicons name="create-outline" size={18} color="#64748B" style={s.rowChevron} />
            </TouchableOpacity>
          )}

          {/* Mot de passe */}
          <TouchableOpacity
            style={s.row}
            onPress={() => navigation.navigate('ChangePassword')}
          >
            <View style={[s.rowIcon, { backgroundColor: 'rgba(245,158,11,0.12)' }]}>
              <Ionicons name="lock-closed" size={18} color="#F59E0B" />
            </View>
            <View style={s.rowInfo}>
              <Text style={s.rowLabel}>Mot de passe</Text>
              <Text style={s.rowValue}>••••••••</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#64748B" style={s.rowChevron} />
          </TouchableOpacity>
        </View>

        {/* Section Préférences */}
        <Text style={s.sectionTitle}>Préférences</Text>
        <View style={s.sectionCard}>
          <TouchableOpacity
            style={[s.row, s.rowFirst]}
            onPress={() => navigation.navigate('SelectCurrency')}
          >
            <View style={[s.rowIcon, { backgroundColor: 'rgba(34,197,94,0.12)' }]}>
              <Ionicons name="cash" size={18} color="#22C55E" />
            </View>
            <View style={s.rowInfo}>
              <Text style={s.rowLabel}>Devise</Text>
              <Text style={s.rowValue}>
                {currency.code} — {currency.symbol}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#64748B" style={s.rowChevron} />
          </TouchableOpacity>
        </View>

        {/* Section Données */}
        <Text style={s.sectionTitle}>Données</Text>
        <View style={s.sectionCard}>
          <TouchableOpacity
            style={[s.row, s.rowFirst]}
            onPress={() => setShowResetModal(true)}
          >
            <View style={[s.rowIcon, { backgroundColor: 'rgba(99,102,241,0.12)' }]}>
              <Ionicons name="refresh" size={18} color="#6366F1" />
            </View>
            <View style={s.rowInfo}>
              <Text style={s.rowValue}>Réinitialiser comptes Harv Eker</Text>
              <Text style={s.rowLabel}>Recréer les 6 comptes par défaut</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#64748B" style={s.rowChevron} />
          </TouchableOpacity>
        </View>

        {/* Section Compte */}
        <Text style={s.sectionTitle}>Compte</Text>
        <View style={s.sectionCard}>
          <TouchableOpacity
            style={[s.logoutRow, s.rowFirst]}
            onPress={() => setShowLogoutModal(true)}
          >
            <Ionicons name="log-out-outline" size={22} color="#EF4444" />
            <Text style={s.logoutText}>Se déconnecter</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={s.dangerRow}
            onPress={() => setShowDeleteModal(true)}
          >
            <Ionicons name="trash-outline" size={22} color="#EF4444" />
            <Text style={s.dangerText}>Supprimer mon compte</Text>
          </TouchableOpacity>
        </View>

        {/* Version */}
        <Text style={s.version}>FinJar v1.0.0 · Expo SDK 52</Text>
      </ScrollView>

      {/* Modal Logout */}
      <Modal
        visible={showLogoutModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLogoutModal(false)}
      >
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            <Text style={s.modalTitle}>Se déconnecter ?</Text>
            <Text style={s.modalDesc}>
              Vos données resteront sauvegardées localement.
            </Text>
            <View style={s.modalBtnRow}>
              <TouchableOpacity
                style={s.modalCancelBtn}
                onPress={() => setShowLogoutModal(false)}
              >
                <Text style={s.modalCancelText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.modalDangerBtn} onPress={handleLogout}>
                <Text style={s.modalDangerText}>Déconnexion</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Reset Harv Eker */}
      <Modal
        visible={showResetModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowResetModal(false)}
      >
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            <Text style={s.modalTitle}>Réinitialiser les comptes ?</Text>
            <Text style={s.modalDesc}>
              Cela va recréer les 6 comptes Harv Eker par défaut (NEC 55%, FFA 10%, LTSS 10%, EDU 10%, PLAY 10%, GIVE 5%). Les comptes existants ne seront pas supprimés.
            </Text>
            <View style={s.modalBtnRow}>
              <TouchableOpacity
                style={s.modalCancelBtn}
                onPress={() => setShowResetModal(false)}
              >
                <Text style={s.modalCancelText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.modalSuccessBtn, processing && { opacity: 0.6 }]}
                onPress={handleResetHarvEker}
                disabled={processing}
              >
                {processing ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={s.modalSuccessText}>Réinitialiser</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Delete Account */}
      <Modal
        visible={showDeleteModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDeleteModal(false)}
      >
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            <Text style={s.modalTitle}>Supprimer votre compte ?</Text>
            <Text style={s.modalDesc}>
              Cette action est irréversible. Toutes vos données (comptes, transactions, paramètres) seront définitivement supprimées.
            </Text>
            <View style={s.modalBtnRow}>
              <TouchableOpacity
                style={s.modalCancelBtn}
                onPress={() => setShowDeleteModal(false)}
              >
                <Text style={s.modalCancelText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.modalDangerBtn, processing && { opacity: 0.6 }]}
                onPress={handleDeleteAccount}
                disabled={processing}
              >
                {processing ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={s.modalDangerText}>Supprimer</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
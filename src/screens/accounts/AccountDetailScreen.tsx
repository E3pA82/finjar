import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  TextInput,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RootScreenProps } from '../../navigation/types';
import { Account } from '../../types/account';
import { Transaction } from '../../types/transaction';
import { useAccounts } from '../../hooks/useAccounts';
import { useCurrency } from '../../context/CurrencyContext';
import { useAuth } from '../../context/AuthContext';
import { getAccountById } from '../../database/repositories/accountRepository';
import { getTransactionsByAccountId } from '../../database/repositories/transactionRepository';
import { formatDate } from '../../utils/formatters';
import { AccountIconPicker } from '../../components/accounts';
import s from './AccountDetailScreen.styles';

export default function AccountDetailScreen({ route, navigation }: RootScreenProps<'AccountDetail'>) {
  const { accountId } = route.params;
  const { user } = useAuth();
  const { formatAmount } = useCurrency();
  const {
    percentageAccounts,
    updateDetails,
    updatePercentage,
    deletePercentage,
    deleteUnrelated,
    refresh,
  } = useAccounts();

  const [account, setAccount] = useState<Account | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Delete modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTransferId, setDeleteTransferId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Edit modal
  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editIcon, setEditIcon] = useState<string>('wallet');
  const [editColor, setEditColor] = useState<string>('#6366F1');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const acc = await getAccountById(accountId);
      setAccount(acc);

      if (acc) {
        const trans = await getTransactionsByAccountId(acc.id, { limit: 5 });
        setTransactions(trans);
      }
    } catch (error) {
      console.error('[AccountDetail] Load failed:', error);
    } finally {
      setLoading(false);
    }
  }, [accountId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  function openEdit() {
    if (!account) return;
    setEditName(account.name);
    setEditDesc(account.description || '');
    setEditIcon(account.icon);
    setEditColor(account.color);
    setShowEditModal(true);
  }

  async function handleSaveEdit() {
    if (!account) return;
    setSaving(true);
    try {
      await updateDetails(account.id, {
        name: editName.trim(),
        description: editDesc.trim(),
        icon: editIcon,
        color: editColor,
      });
      setShowEditModal(false);
      await loadData();
      await refresh();
    } catch (error: any) {
      console.error('[AccountDetail] Edit failed:', error);
    } finally {
      setSaving(false);
    }
  }

  function openDelete() {
    setDeleteTransferId(null);
    setShowDeleteModal(true);
  }

  async function handleDelete() {
    if (!account) return;

    if (account.type === 'percentage') {
      if (!deleteTransferId) return;
      setDeleting(true);
      try {
        await deletePercentage(account.id, deleteTransferId);
        navigation.goBack();
      } catch (error: any) {
        console.error('[AccountDetail] Delete failed:', error);
      } finally {
        setDeleting(false);
      }
    } else {
      setDeleting(true);
      try {
        await deleteUnrelated(account.id);
        navigation.goBack();
      } catch (error: any) {
        console.error('[AccountDetail] Delete failed:', error);
      } finally {
        setDeleting(false);
      }
    }
  }

  if (loading) {
    return (
      <View style={s.centered}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  if (!account) {
    return (
      <View style={s.centered}>
        <Ionicons name="alert-circle-outline" size={48} color="#64748B" />
        <Text style={{ color: '#94A3B8', marginTop: 12, fontSize: 16 }}>
          Compte non trouvé
        </Text>
        <TouchableOpacity
          style={{ marginTop: 20 }}
          onPress={() => navigation.goBack()}
        >
          <Text style={{ color: '#6366F1', fontSize: 16, fontWeight: '600' }}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isPercentage = account.type === 'percentage';
  const otherPctAccounts = percentageAccounts.filter((a) => a.id !== account.id);

  return (
    <View style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#F8FAFC" />
        </TouchableOpacity>
        <View style={s.headerInfo}>
          <Text style={s.headerName} numberOfLines={1}>{account.name}</Text>
          <Text style={s.headerType}>
            {isPercentage ? `Compte à pourcentage · ${account.percentage}%` : 'Compte libre'}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#6366F1"
            colors={['#6366F1']}
            progressBackgroundColor="#1E293B"
          />
        }
      >
        {/* Solde */}
        <View style={s.balanceCard}>
          <Text style={s.balanceLabel}>Solde actuel</Text>
          <Text style={[s.balanceAmount, { color: account.balance < 0 ? '#EF4444' : '#F8FAFC' }]}>
            {formatAmount(account.balance)}
          </Text>

          <View style={s.badgeRow}>
            <View style={[s.badge, isPercentage ? s.badgePct : s.badgeFree]}>
              <Ionicons
                name={isPercentage ? 'pie-chart' : 'albums'}
                size={14}
                color={isPercentage ? '#818CF8' : '#94A3B8'}
              />
              <Text style={[s.badgeText, isPercentage ? s.badgeTextPct : s.badgeTextFree]}>
                {isPercentage ? `${account.percentage}%` : 'Libre'}
              </Text>
            </View>
          </View>

          {isPercentage ? (
            <View style={s.progressSection}>
              <View style={s.progressBg}>
                <View
                  style={[
                    s.progressFill,
                    {
                      width: `${Math.min(account.percentage, 100)}%`,
                      backgroundColor: account.color,
                    },
                  ]}
                />
              </View>
              <Text style={s.progressLabel}>
                {account.percentage}% du revenu alloué à ce compte
              </Text>
            </View>
          ) : null}
        </View>

        {/* Description */}
        <View style={s.descCard}>
          <Text style={s.descTitle}>Description</Text>
          {account.description ? (
            <Text style={s.descText}>{account.description}</Text>
          ) : (
            <Text style={s.descEmpty}>Aucune description</Text>
          )}
        </View>

        {/* Transactions */}
        <View style={s.transSection}>
          <View style={s.transSectionHeader}>
            <Text style={s.transSectionTitle}>Dernières transactions</Text>
          </View>

          {transactions.length === 0 ? (
            <Text style={s.transEmpty}>Aucune transaction pour ce compte</Text>
          ) : (
            transactions.map((t) => (
              <TouchableOpacity
                key={t.id}
                style={s.transItem}
                onPress={() =>
                  navigation.navigate('TransactionDetail', {
                    transactionId: t.parent_transaction_id || t.id,
                  })
                }
              >
                <Ionicons
                  name={t.type === 'income' ? 'arrow-up-circle' : 'arrow-down-circle'}
                  size={24}
                  color={t.type === 'income' ? '#22C55E' : '#EF4444'}
                  style={s.transIcon}
                />
                <View style={s.transInfo}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={s.transReason} numberOfLines={1}>
                      {t.parent_transaction_id
                        ? t.reason.split(' → ')[0]
                        : t.reason}
                    </Text>
                    {t.is_auto_allocated === 1 ? (
                      <View
                        style={{
                          backgroundColor: 'rgba(99,102,241,0.12)',
                          paddingHorizontal: 5,
                          paddingVertical: 1,
                          borderRadius: 4,
                          marginLeft: 6,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 9,
                            color: '#818CF8',
                            fontWeight: '600',
                          }}
                        >
                          Auto
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={s.transDate}>
                    {formatDate(t.date, 'relative')}
                  </Text>
                </View>
                <Text
                  style={[
                    s.transAmount,
                    {
                      color: t.type === 'income' ? '#22C55E' : '#EF4444',
                    },
                  ]}
                >
                  {t.type === 'income' ? '+' : '-'}
                  {formatAmount(t.amount)}
                </Text>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Actions */}
        <View style={s.actionsRow}>
          <TouchableOpacity style={s.editBtn} onPress={openEdit} activeOpacity={0.7}>
            <Ionicons name="create" size={20} color="#F8FAFC" />
            <Text style={s.editBtnText}>Modifier</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.deleteBtn} onPress={openDelete} activeOpacity={0.7}>
            <Ionicons name="trash" size={20} color="#EF4444" />
            <Text style={s.deleteBtnText}>Supprimer</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* ====== MODAL SUPPRESSION ====== */}
      <Modal
        visible={showDeleteModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDeleteModal(false)}
      >
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            <Text style={s.modalTitle}>Supprimer ce compte ?</Text>
            <Text style={s.modalDesc}>
              {isPercentage
                ? `Le pourcentage (${account.percentage}%) et le solde (${formatAmount(account.balance)}) seront transférés au compte sélectionné.`
                : `Le compte "${account.name}" sera supprimé définitivement.`}
            </Text>

            {isPercentage && otherPctAccounts.length > 0 ? (
              <>
                <Text style={s.modalLabel}>Transférer vers :</Text>
                <ScrollView style={{ maxHeight: 200 }}>
                  {otherPctAccounts.map((a) => (
                    <TouchableOpacity
                      key={a.id}
                      style={[
                        s.modalItem,
                        deleteTransferId === a.id && s.modalItemActive,
                      ]}
                      onPress={() => setDeleteTransferId(a.id)}
                    >
                      <View
                        style={[s.modalItemDot, { backgroundColor: a.color }]}
                      />
                      <Text style={s.modalItemName}>{a.name}</Text>
                      <Text style={s.modalItemPct}>{a.percentage}%</Text>
                      {deleteTransferId === a.id ? (
                        <Ionicons
                          name="checkmark-circle"
                          size={20}
                          color="#6366F1"
                          style={{ marginLeft: 8 }}
                        />
                      ) : null}
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </>
            ) : null}

            {isPercentage && otherPctAccounts.length === 0 ? (
              <Text style={{ color: '#EF4444', fontSize: 14, marginBottom: 16 }}>
                Impossible de supprimer le dernier compte à pourcentage.
              </Text>
            ) : null}

            <View style={s.modalBtnRow}>
              <TouchableOpacity
                style={s.modalCancelBtn}
                onPress={() => setShowDeleteModal(false)}
              >
                <Text style={s.modalCancelText}>Annuler</Text>
              </TouchableOpacity>

              {!(isPercentage && otherPctAccounts.length === 0) ? (
                <TouchableOpacity
                  style={[s.modalDeleteBtn, deleting && { opacity: 0.6 }]}
                  onPress={handleDelete}
                  disabled={deleting || (isPercentage && !deleteTransferId)}
                >
                  {deleting ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <Text style={s.modalDeleteText}>Supprimer</Text>
                  )}
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
        </View>
      </Modal>

      {/* ====== MODAL ÉDITION ====== */}
      <Modal
        visible={showEditModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={s.modalOverlay}>
          <View style={[s.modalContent, { maxHeight: '90%' }]}>
            <Text style={s.modalTitle}>Modifier le compte</Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Nom */}
              <View style={s.editSection}>
                <Text style={s.editLabel}>Nom</Text>
                <View style={s.editInputRow}>
                  <Ionicons
                    name="create-outline"
                    size={20}
                    color="#64748B"
                    style={{ marginRight: 10 }}
                  />
                  <TextInput
                    style={s.editInput}
                    value={editName}
                    onChangeText={setEditName}
                    placeholder="Nom du compte"
                    placeholderTextColor="#64748B"
                    maxLength={50}
                  />
                </View>
              </View>

              {/* Description */}
              <View style={s.editSection}>
                <Text style={s.editLabel}>Description</Text>
                <TextInput
                  style={s.editTextArea}
                  value={editDesc}
                  onChangeText={setEditDesc}
                  placeholder="Description"
                  placeholderTextColor="#64748B"
                  multiline
                  maxLength={200}
                  numberOfLines={3}
                />
              </View>

              {/* Icône & couleur */}
              <View style={s.editSection}>
                <Text style={s.editLabel}>Apparence</Text>
                <AccountIconPicker
                  selectedIcon={editIcon}
                  selectedColor={editColor}
                  onIconChange={setEditIcon}
                  onColorChange={setEditColor}
                />
              </View>
            </ScrollView>

            <View style={s.modalBtnRow}>
              <TouchableOpacity
                style={s.modalCancelBtn}
                onPress={() => setShowEditModal(false)}
              >
                <Text style={s.modalCancelText}>Annuler</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[s.editSaveBtn, saving && { opacity: 0.6 }]}
                onPress={handleSaveEdit}
                disabled={saving || !editName.trim()}
              >
                {saving ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={s.editSaveText}>Enregistrer</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
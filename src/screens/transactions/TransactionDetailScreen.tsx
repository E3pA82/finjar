import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RootScreenProps } from '../../navigation/types';
import { Transaction } from '../../types/transaction';
import { useCurrency } from '../../context/CurrencyContext';
import { useTransactions } from '../../hooks/useTransactions';
import {
  getTransactionById,
  getChildTransactions,
} from '../../database/repositories/transactionRepository';
import { formatDate } from '../../utils/formatters';
import s from './TransactionDetailScreen.styles';

export default function TransactionDetailScreen({
  route,
  navigation,
}: RootScreenProps<'TransactionDetail'>) {
  const { transactionId } = route.params;
  const { formatAmount } = useCurrency();
  const { remove } = useTransactions();

  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [children, setChildren] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Delete
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const trans = await getTransactionById(transactionId);
      setTransaction(trans);

      if (trans && trans.is_auto_allocated === 1 && !trans.parent_transaction_id) {
        const kids = await getChildTransactions(trans.id);
        setChildren(kids);
      } else {
        setChildren([]);
      }
    } catch (error) {
      console.error('[TransDetail] Load failed:', error);
    } finally {
      setLoading(false);
    }
  }, [transactionId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  async function handleDelete() {
    if (!transaction) return;
    setDeleting(true);
    try {
      await remove(transaction.id);
      navigation.goBack();
    } catch (error: any) {
      console.error('[TransDetail] Delete failed:', error);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <View style={s.centered}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  if (!transaction) {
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

  const isIncome = transaction.type === 'income';
  const isAutoParent = transaction.is_auto_allocated === 1 && !transaction.parent_transaction_id;
  const isChild = !!transaction.parent_transaction_id;

  return (
    <View style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#F8FAFC" />
        </TouchableOpacity>
        <View style={s.headerInfo}>
          <Text style={s.headerTitle}>Détail de la transaction</Text>
          <Text style={[s.headerType, { color: isIncome ? '#22C55E' : '#EF4444' }]}>
            {isIncome ? 'Entrée' : 'Sortie'}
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
        {/* Montant */}
        <View
          style={[
            s.amountCard,
            isIncome ? s.amountCardIncome : s.amountCardExpense,
          ]}
        >
          <Text style={[s.amountPrefix, isIncome ? s.amountIncome : s.amountExpense]}>
            {isIncome ? 'Reçu' : 'Dépensé'}
          </Text>
          <Text style={[s.amountValue, isIncome ? s.amountIncome : s.amountExpense]}>
            {isIncome ? '+' : '-'}{formatAmount(transaction.amount)}
          </Text>
        </View>

        {/* Badge auto-alloué */}
        {isAutoParent ? (
          <View style={s.autoBadge}>
            <Ionicons name="git-branch-outline" size={16} color="#818CF8" />
            <Text style={s.autoBadgeText}>Transaction auto-allouée</Text>
          </View>
        ) : null}

        {isChild ? (
          <View style={s.autoBadge}>
            <Ionicons name="git-branch-outline" size={16} color="#818CF8" />
            <Text style={s.autoBadgeText}>Sous-transaction (auto-allocation)</Text>
          </View>
        ) : null}

        {/* Infos */}
        <View style={s.infoCard}>
          {/* Raison */}
          <View style={s.infoRow}>
            <View style={s.infoIcon}>
              <Ionicons name="document-text-outline" size={18} color="#94A3B8" />
            </View>
            <View style={s.infoContent}>
              <Text style={s.infoLabel}>Raison</Text>
              <Text style={s.infoValue}>{transaction.reason}</Text>
            </View>
          </View>

          {/* Description */}
          <View style={[s.infoRow, s.infoRowBorder]}>
            <View style={s.infoIcon}>
              <Ionicons name="chatbubble-outline" size={18} color="#94A3B8" />
            </View>
            <View style={s.infoContent}>
              <Text style={s.infoLabel}>Description</Text>
              <Text style={transaction.description ? s.infoValue : s.infoValueMuted}>
                {transaction.description || 'Aucune description'}
              </Text>
            </View>
          </View>

          {/* Compte */}
          {isAutoParent ? (
            <View style={[s.infoRow, s.infoRowBorder]}>
              <View style={s.infoIcon}>
                <Ionicons name="git-branch-outline" size={18} color="#818CF8" />
              </View>
              <View style={s.infoContent}>
                <Text style={s.infoLabel}>Compte</Text>
                <Text style={[s.infoValue, { color: '#818CF8' }]}>
                  Répartition automatique ({children.length} comptes)
                </Text>
              </View>
            </View>
          ) : (
            <TouchableOpacity
              style={[s.infoRow, s.infoRowBorder]}
              onPress={() => {
                if (transaction.account_id) {
                  navigation.navigate('AccountDetail', { accountId: transaction.account_id });
                }
              }}
            >
              <View style={s.infoIcon}>
                <Ionicons
                  name={(transaction.account_icon as any) || 'wallet'}
                  size={18}
                  color={transaction.account_color || '#94A3B8'}
                />
              </View>
              <View style={s.infoContent}>
                <Text style={s.infoLabel}>Compte</Text>
                <View style={s.accountRow}>
                  <View
                    style={[
                      s.accountDot,
                      { backgroundColor: transaction.account_color || '#6366F1' },
                    ]}
                  />
                  <Text style={s.accountName}>
                    {transaction.account_name || 'Inconnu'}
                  </Text>
                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color="#64748B"
                    style={s.accountChevron}
                  />
                </View>
              </View>
            </TouchableOpacity>
          )}

          {/* Date */}
          <View style={[s.infoRow, s.infoRowBorder]}>
            <View style={s.infoIcon}>
              <Ionicons name="calendar-outline" size={18} color="#94A3B8" />
            </View>
            <View style={s.infoContent}>
              <Text style={s.infoLabel}>Date</Text>
              <Text style={s.infoValue}>{formatDate(transaction.date, 'long')}</Text>
            </View>
          </View>
        </View>

        {/* Sous-transactions auto-allouées */}
        {isAutoParent && children.length > 0 ? (
          <View style={s.childrenCard}>
            <Text style={s.childrenTitle}>
              Répartition ({children.length} comptes)
            </Text>
            {children.map((child) => (
              <View key={child.id} style={s.childRow}>
                <View
                  style={[
                    s.childDot,
                    { backgroundColor: child.account_color || '#6366F1' },
                  ]}
                />
                <Text style={s.childName} numberOfLines={1}>
                  {child.account_name || 'Compte'}
                </Text>
                <Text style={s.childPct}>
                  {Math.round((child.amount / transaction.amount) * 100)}%
                </Text>
                <Text style={s.childAmount}>
                  +{formatAmount(child.amount)}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        {/* Métadonnées */}
        <View style={s.metaCard}>
          <View style={s.metaRow}>
            <Text style={s.metaLabel}>Créé le</Text>
            <Text style={s.metaValue}>
              {formatDate(transaction.created_at, 'short')}
            </Text>
          </View>
          {transaction.updated_at !== transaction.created_at ? (
            <View style={s.metaRow}>
              <Text style={s.metaLabel}>Modifié le</Text>
              <Text style={s.metaValue}>
                {formatDate(transaction.updated_at, 'short')}
              </Text>
            </View>
          ) : null}
          <View style={s.metaRow}>
            <Text style={s.metaLabel}>ID</Text>
            <Text style={s.metaValue}>
              {transaction.id.substring(0, 8)}...
            </Text>
          </View>
        </View>

        {/* Actions — pas pour les enfants auto-alloués */}
        {!isChild ? (
          <View style={s.actionsRow}>
            <TouchableOpacity
              style={s.editBtn}
              onPress={() =>
                navigation.navigate('EditTransaction', {
                  transactionId: transaction.id,
                })
              }
              activeOpacity={0.7}
            >
              <Ionicons name="create" size={20} color="#F8FAFC" />
              <Text style={s.editBtnText}>Modifier</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={s.deleteBtn}
              onPress={() => setShowDeleteModal(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="trash" size={20} color="#EF4444" />
              <Text style={s.deleteBtnText}>Supprimer</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </ScrollView>

      {/* Modal suppression */}
      <Modal
        visible={showDeleteModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDeleteModal(false)}
      >
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            <Text style={s.modalTitle}>Supprimer cette transaction ?</Text>
            <Text style={s.modalDesc}>
              {isAutoParent
                ? `Cette action supprimera la transaction (${formatAmount(transaction.amount)}) et les ${children.length} sous-transactions associées. Les soldes des comptes seront restaurés.`
                : `Le montant de ${formatAmount(transaction.amount)} sera restauré au solde du compte "${transaction.account_name}".`}
            </Text>

            <View style={s.modalBtnRow}>
              <TouchableOpacity
                style={s.modalCancelBtn}
                onPress={() => setShowDeleteModal(false)}
              >
                <Text style={s.modalCancelText}>Annuler</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[s.modalDeleteBtn, deleting && { opacity: 0.6 }]}
                onPress={handleDelete}
                disabled={deleting}
              >
                {deleting ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={s.modalDeleteText}>Supprimer</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
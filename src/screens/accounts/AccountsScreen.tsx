import React, { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { useAccounts } from '../../hooks/useAccounts';
import { useCurrency } from '../../context/CurrencyContext';
import { AccountCard } from '../../components/accounts';
import s from './AccountsScreen.styles';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function AccountsScreen() {
  const navigation = useNavigation<Nav>();
  const {
    percentageAccounts,
    unrelatedAccounts,
    accountSummary,
    isLoading,
    refresh,
  } = useAccounts();
  const { formatAmount } = useCurrency();

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  const totalPct = accountSummary?.totalPercentage ?? 0;
  const totalBalance = accountSummary?.totalBalance ?? 0;
  const totalAccounts = percentageAccounts.length + unrelatedAccounts.length;

  const isEmpty = totalAccounts === 0;

  return (
    <View style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <Text style={s.headerTitle}>Mes Comptes</Text>
        <TouchableOpacity
          style={s.addBtn}
          onPress={() => navigation.navigate('CreateAccount')}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      {isLoading && !refreshing ? (
        <View style={s.emptyContainer}>
          <ActivityIndicator size="large" color="#6366F1" />
        </View>
      ) : isEmpty ? (
        /* État vide */
        <View style={s.emptyContainer}>
          <View style={s.emptyIconCircle}>
            <Ionicons name="wallet-outline" size={36} color="#6366F1" />
          </View>
          <Text style={s.emptyTitle}>Aucun compte</Text>
          <Text style={s.emptyDesc}>
            Créez votre premier compte pour commencer à gérer vos finances avec la méthode Harv Eker.
          </Text>
          <TouchableOpacity
            style={s.emptyBtn}
            onPress={() => navigation.navigate('CreateAccount')}
            activeOpacity={0.8}
          >
            <Ionicons name="add-circle" size={20} color="#FFF" />
            <Text style={s.emptyBtnText}>Créer mon premier compte</Text>
          </TouchableOpacity>
        </View>
      ) : (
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
          {/* Résumé */}
          <View style={s.summaryRow}>
            <View style={s.summaryCard}>
              <Text style={s.summaryValue}>{totalAccounts}</Text>
              <Text style={s.summaryLabel}>Comptes actifs</Text>
            </View>
            <View style={s.summaryCard}>
              <Text style={s.summaryValue}>{formatAmount(totalBalance)}</Text>
              <Text style={s.summaryLabel}>Solde total</Text>
            </View>
          </View>

          {/* Barre globale des pourcentages */}
          {percentageAccounts.length > 0 ? (
            <View style={s.globalBar}>
              <View style={s.globalBarHeader}>
                <Text style={s.globalBarTitle}>Répartition du revenu</Text>
                <Text
                  style={[
                    s.globalBarPct,
                    totalPct === 100 ? s.globalBarPctOk : s.globalBarPctWarning,
                  ]}
                >
                  {totalPct}%
                </Text>
              </View>

              {/* Barre segmentée */}
              <View style={s.globalProgressBg}>
                {percentageAccounts.map((acc) => (
                  <View
                    key={acc.id}
                    style={[
                      s.globalProgressSegment,
                      {
                        width: `${acc.percentage}%`,
                        backgroundColor: acc.color,
                      },
                    ]}
                  />
                ))}
              </View>

              {/* Légende */}
              <View style={s.globalBarLegend}>
                {percentageAccounts.map((acc) => (
                  <View key={acc.id} style={s.legendItem}>
                    <View style={[s.legendDot, { backgroundColor: acc.color }]} />
                    <Text style={s.legendText}>
                      {acc.name.split(' - ')[0]} {acc.percentage}%
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {/* Section comptes à pourcentage */}
          {percentageAccounts.length > 0 ? (
            <>
              <View style={s.sectionHeader}>
                <Ionicons
                  name="pie-chart"
                  size={18}
                  color="#6366F1"
                  style={s.sectionIcon}
                />
                <Text style={s.sectionTitle}>Comptes à pourcentage</Text>
                <Text style={s.sectionCount}>{percentageAccounts.length}</Text>
              </View>

              {percentageAccounts.map((account) => (
                <AccountCard
                  key={account.id}
                  account={account}
                  onPress={() =>
                    navigation.navigate('AccountDetail', { accountId: account.id })
                  }
                />
              ))}
            </>
          ) : null}

          {/* Séparateur */}
          {percentageAccounts.length > 0 && unrelatedAccounts.length > 0 ? (
            <View style={s.divider} />
          ) : null}

          {/* Section comptes libres */}
          {unrelatedAccounts.length > 0 ? (
            <>
              <View style={s.sectionHeader}>
                <Ionicons
                  name="albums"
                  size={18}
                  color="#94A3B8"
                  style={s.sectionIcon}
                />
                <Text style={s.sectionTitle}>Comptes libres</Text>
                <Text style={s.sectionCount}>{unrelatedAccounts.length}</Text>
              </View>

              {unrelatedAccounts.map((account) => (
                <AccountCard
                  key={account.id}
                  account={account}
                  onPress={() =>
                    navigation.navigate('AccountDetail', { accountId: account.id })
                  }
                />
              ))}
            </>
          ) : null}
        </ScrollView>
      )}
    </View>
  );
}
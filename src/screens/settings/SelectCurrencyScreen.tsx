import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useCurrency } from '../../context/CurrencyContext';
import { useAuth } from '../../context/AuthContext';
import { Currency } from '../../types/currency';
import { CURRENCIES } from '../../utils/currencies';
import { updateCurrency } from '../../database/repositories/userRepository';

export default function SelectCurrencyScreen() {
  const navigation = useNavigation();
  const { currency: currentCurrency, setCurrency } = useCurrency();
  const { user, refreshUser } = useAuth();
  const [search, setSearch] = useState('');

  const filtered = search.trim()
    ? CURRENCIES.filter(
        (c) =>
          c.code.toLowerCase().includes(search.toLowerCase()) ||
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.symbol.toLowerCase().includes(search.toLowerCase())
      )
    : CURRENCIES;

  async function handleSelect(item: Currency) {
    try {
      setCurrency(item);
      if (user) {
        await updateCurrency(user.id, item.code);
        await refreshUser();
      }
      navigation.goBack();
    } catch (error) {
      console.error('[SelectCurrency] Failed:', error);
    }
  }

  function renderItem({ item }: { item: Currency }) {
    const isSelected = currentCurrency.code === item.code;

    return (
      <TouchableOpacity
        style={[st.item, isSelected && st.itemActive]}
        onPress={() => handleSelect(item)}
        activeOpacity={0.7}
      >
        <View style={st.itemLeft}>
          <View style={st.codeBox}>
            <Text style={st.codeText}>{item.code}</Text>
          </View>
          <View style={st.itemInfo}>
            <Text style={st.itemName}>{item.name}</Text>
            <Text style={st.itemSymbol}>{item.symbol}</Text>
          </View>
        </View>

        {isSelected ? (
          <Ionicons name="checkmark-circle" size={24} color="#6366F1" />
        ) : null}
      </TouchableOpacity>
    );
  }

  return (
    <View style={st.container}>
      {/* Header */}
      <View style={st.header}>
        <TouchableOpacity style={st.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#F8FAFC" />
        </TouchableOpacity>
        <Text style={st.headerTitle}>Sélectionner une devise</Text>
      </View>

      {/* Search */}
      <View style={st.searchContainer}>
        <View style={st.searchRow}>
          <Ionicons name="search-outline" size={18} color="#64748B" />
          <TextInput
            style={st.searchInput}
            placeholder="Rechercher une devise..."
            placeholderTextColor="#64748B"
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
            autoCapitalize="none"
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color="#64748B" />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Current */}
      <View style={st.currentRow}>
        <Ionicons name="cash" size={16} color="#22C55E" />
        <Text style={st.currentText}>
          Actuelle : {currentCurrency.code} ({currentCurrency.symbol})
        </Text>
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.code}
        renderItem={renderItem}
        contentContainerStyle={st.listContent}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={st.separator} />}
      />
    </View>
  );
}

const st = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 16 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#1E293B', justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#F8FAFC', flex: 1 },
  searchContainer: { paddingHorizontal: 20, marginBottom: 8 },
  searchRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1E293B', borderRadius: 12, paddingHorizontal: 14, height: 44, borderWidth: 1, borderColor: '#334155' },
  searchInput: { flex: 1, color: '#F8FAFC', fontSize: 15, marginLeft: 10, height: '100%' },
  currentRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 10 },
  currentText: { fontSize: 13, color: '#94A3B8', marginLeft: 8 },
  listContent: { paddingHorizontal: 20, paddingBottom: 40 },
  separator: { height: 1, backgroundColor: '#1E293B' },
  item: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, paddingHorizontal: 4 },
  itemActive: { opacity: 1 },
  itemLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  codeBox: { backgroundColor: '#1E293B', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, marginRight: 14, minWidth: 50, alignItems: 'center' },
  codeText: { fontSize: 14, fontWeight: '700', color: '#F8FAFC' },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 15, color: '#F8FAFC', fontWeight: '500' },
  itemSymbol: { fontSize: 13, color: '#64748B', marginTop: 2 },
});
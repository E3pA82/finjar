import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function NewTransactionScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Nouvelle Transaction</Text>
      <Text style={styles.subtitle}>Phase 6</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: '700', color: '#F8FAFC', marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#64748B' },
});
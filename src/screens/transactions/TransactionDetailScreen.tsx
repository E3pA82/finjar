import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { RootScreenProps } from '../../navigation/types';

export default function TransactionDetailScreen({ route, navigation }: RootScreenProps<'TransactionDetail'>) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Détail Transaction</Text>
      <Text style={styles.subtitle}>ID: {route.params.transactionId}</Text>
      <TouchableOpacity style={styles.button} onPress={() => navigation.goBack()}>
        <Text style={styles.buttonText}>Retour</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A', justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: '700', color: '#F8FAFC', marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#64748B', marginBottom: 24 },
  button: { backgroundColor: '#334155', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 10 },
  buttonText: { color: '#F8FAFC', fontSize: 16 },
});
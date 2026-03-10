import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

export default function App(): JSX.Element {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>FinJar</Text>
      <Text style={styles.subtitle}>Gestion Financière</Text>
      <Text style={styles.description}>Méthode Harv Eker</Text>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>Expo SDK 52 · Offline-First</Text>
      </View>
      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#e94560',
    marginBottom: 8,
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 20,
    color: '#eaeaea',
    marginBottom: 4,
  },
  description: {
    fontSize: 16,
    color: '#aaaaaa',
    marginBottom: 24,
  },
  badge: {
    backgroundColor: '#16213e',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#0f3460',
  },
  badgeText: {
    fontSize: 12,
    color: '#888888',
  },
});
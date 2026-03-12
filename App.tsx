import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/context/AuthContext';
import { DataProvider } from './src/context/DataContext';
import { CurrencyProvider } from './src/context/CurrencyContext';
import RootNavigator from './src/navigation/RootNavigator';

export default function App(): JSX.Element {
  return (
    <AuthProvider>
      <CurrencyProvider>
        <DataProvider>
          <StatusBar style="light" />
          <RootNavigator />
        </DataProvider>
      </CurrencyProvider>
    </AuthProvider>
  );
}
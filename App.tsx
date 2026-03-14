import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { AuthProvider } from './src/context/AuthContext';
import { DataProvider } from './src/context/DataContext';
import { CurrencyProvider } from './src/context/CurrencyContext';
import RootNavigator from './src/navigation/RootNavigator';

// Empêcher le splash screen de se cacher automatiquement
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App(): JSX.Element {
  useEffect(() => {
    // Cacher le splash screen après un court délai
    const timer = setTimeout(() => {
      SplashScreen.hideAsync().catch(() => {});
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <AuthProvider>
      <CurrencyProvider>
        <DataProvider>
          <StatusBar barStyle="light-content" backgroundColor="#0F172A" />
          <RootNavigator />
        </DataProvider>
      </CurrencyProvider>
    </AuthProvider>
  );
}
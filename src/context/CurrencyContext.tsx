import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Currency, CurrencyContextType } from '../types/currency';
import {
  getDefaultCurrency,
  getCurrencyByCode,
  formatAmount as formatAmountService,
} from '../services/currencyService';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CURRENCY_STORAGE_KEY = 'finjar_selected_currency';

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

interface CurrencyProviderProps {
  children: React.ReactNode;
  initialCurrencyCode?: string;
}

export function CurrencyProvider({ children, initialCurrencyCode }: CurrencyProviderProps) {
  const [currency, setCurrencyState] = useState<Currency>(
    initialCurrencyCode
      ? getCurrencyByCode(initialCurrencyCode)
      : getDefaultCurrency()
  );

  // Charger la devise sauvegardée au montage
  useEffect(() => {
    loadSavedCurrency();
  }, []);

  // Si initialCurrencyCode change (ex: après login)
  useEffect(() => {
    if (initialCurrencyCode) {
      const newCurrency = getCurrencyByCode(initialCurrencyCode);
      setCurrencyState(newCurrency);
    }
  }, [initialCurrencyCode]);

  async function loadSavedCurrency() {
    try {
      const savedCode = await AsyncStorage.getItem(CURRENCY_STORAGE_KEY);
      if (savedCode) {
        const saved = getCurrencyByCode(savedCode);
        setCurrencyState(saved);
        console.log(`[Currency] Loaded saved currency: ${saved.code}`);
      }
    } catch (error) {
      console.error('[Currency] Failed to load saved currency:', error);
    }
  }

  const setCurrency = useCallback(async (newCurrency: Currency) => {
    setCurrencyState(newCurrency);
    try {
      await AsyncStorage.setItem(CURRENCY_STORAGE_KEY, newCurrency.code);
      console.log(`[Currency] Saved currency: ${newCurrency.code}`);
    } catch (error) {
      console.error('[Currency] Failed to save currency:', error);
    }
  }, []);

  const formatAmount = useCallback(
    (amount: number): string => {
      return formatAmountService(amount, currency.code);
    },
    [currency.code]
  );

  const value: CurrencyContextType = {
    currency,
    setCurrency,
    formatAmount,
  };

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency(): CurrencyContextType {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
}

export default CurrencyContext;
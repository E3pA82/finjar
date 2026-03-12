import { Currency } from '../types/currency';
import { CURRENCIES } from '../utils/currencies';
import { formatCurrency } from '../utils/formatters';

const DEFAULT_CURRENCY_CODE = 'MGA';

export function getAllCurrencies(): Currency[] {
  return CURRENCIES;
}

export function getCurrencyByCode(code: string): Currency {
  const currency = CURRENCIES.find(
    (c) => c.code.toUpperCase() === code.toUpperCase()
  );

  if (!currency) {
    console.warn(`[CurrencyService] Currency not found: ${code}, falling back to MGA`);
    return getDefaultCurrency();
  }

  return currency;
}

export function getDefaultCurrency(): Currency {
  return CURRENCIES[0]; // MGA toujours en premier
}

export function formatAmount(amount: number, currencyCode: string = DEFAULT_CURRENCY_CODE): string {
  return formatCurrency(amount, currencyCode);
}

export function searchCurrencies(query: string): Currency[] {
  if (!query || query.trim().length === 0) {
    return CURRENCIES;
  }

  const search = query.trim().toLowerCase();

  return CURRENCIES.filter(
    (c) =>
      c.code.toLowerCase().includes(search) ||
      c.name.toLowerCase().includes(search) ||
      c.symbol.toLowerCase().includes(search)
  );
}
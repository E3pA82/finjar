export interface Currency {
  code: string;
  name: string;
  symbol: string;
  locale: string;
  flag?: string;
}

export interface CurrencyContextType {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  formatAmount: (amount: number) => string;
}
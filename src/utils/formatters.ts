import { CURRENCIES } from './currencies';

export function formatCurrency(amount: number, currencyCode: string = 'MGA'): string {
  const currency = CURRENCIES.find((c) => c.code === currencyCode);
  const symbol = currency?.symbol ?? currencyCode;

  const absAmount = Math.abs(amount);
  const formatted = formatNumber(absAmount);

  const sign = amount < 0 ? '-' : '';

  // Placement du symbole selon la devise
  switch (currencyCode) {
    case 'MGA':
      return `${sign}${formatted} Ar`;
    case 'EUR':
      return `${sign}${formatted} €`;
    case 'GBP':
      return `${sign}£${formatted}`;
    case 'JPY':
      return `${sign}¥${formatted}`;
    case 'USD':
    case 'CAD':
    case 'AUD':
      return `${sign}$${formatted}`;
    default:
      return `${sign}${formatted} ${symbol}`;
  }
}

export function formatNumber(value: number): string {
  const parts = value.toFixed(0).split('.');
  const intPart = parts[0];

  // Ajouter les séparateurs de milliers (espace)
  const formatted = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  return formatted;
}

export function formatDecimal(value: number, decimals: number = 2): string {
  const parts = value.toFixed(decimals).split('.');
  const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  if (decimals === 0) {
    return intPart;
  }

  return `${intPart},${parts[1]}`;
}

export function formatDate(dateString: string, format: 'short' | 'medium' | 'long' | 'relative' = 'medium'): string {
  const date = new Date(dateString);

  if (isNaN(date.getTime())) {
    return dateString;
  }

  switch (format) {
    case 'short':
      return formatDateShort(date);
    case 'medium':
      return formatDateMedium(date);
    case 'long':
      return formatDateLong(date);
    case 'relative':
      return formatDateRelative(date);
    default:
      return formatDateMedium(date);
  }
}

function formatDateShort(date: Date): string {
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

function formatDateMedium(date: Date): string {
  const day = date.getDate();
  const month = MONTHS[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

function formatDateLong(date: Date): string {
  const dayName = DAYS[date.getDay()];
  const day = date.getDate();
  const month = MONTHS[date.getMonth()];
  const year = date.getFullYear();
  return `${dayName} ${day} ${month} ${year}`;
}

function formatDateRelative(date: Date): string {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  const diffTime = today.getTime() - target.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Aujourd'hui";
  if (diffDays === 1) return 'Hier';
  if (diffDays === 2) return 'Avant-hier';
  if (diffDays < 7) return `Il y a ${diffDays} jours`;
  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return `Il y a ${weeks} semaine${weeks > 1 ? 's' : ''}`;
  }

  return formatDateMedium(date);
}

export function formatPercentage(value: number): string {
  if (Number.isInteger(value)) {
    return `${value}%`;
  }
  return `${value.toFixed(1)}%`;
}

export function truncateText(text: string, maxLength: number): string {
  if (!text || text.length <= maxLength) {
    return text || '';
  }
  return text.substring(0, maxLength - 3) + '...';
}

export function getDateRangeForPeriod(period: string): { startDate: string; endDate: string } {
  const now = new Date();
  const endDate = now.toISOString().split('T')[0];

  let startDate: string;

  switch (period) {
    case '7d': {
      const start = new Date(now);
      start.setDate(start.getDate() - 7);
      startDate = start.toISOString().split('T')[0];
      break;
    }
    case '30d': {
      const start = new Date(now);
      start.setDate(start.getDate() - 30);
      startDate = start.toISOString().split('T')[0];
      break;
    }
    case '90d': {
      const start = new Date(now);
      start.setDate(start.getDate() - 90);
      startDate = start.toISOString().split('T')[0];
      break;
    }
    case '1y': {
      const start = new Date(now);
      start.setFullYear(start.getFullYear() - 1);
      startDate = start.toISOString().split('T')[0];
      break;
    }
    case 'all':
      startDate = '2000-01-01';
      break;
    default:
      const start30 = new Date(now);
      start30.setDate(start30.getDate() - 30);
      startDate = start30.toISOString().split('T')[0];
  }

  return { startDate, endDate };
}

export function getTodayDateString(): string {
  return new Date().toISOString().split('T')[0];
}

const MONTHS = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

const DAYS = [
  'Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi',
];
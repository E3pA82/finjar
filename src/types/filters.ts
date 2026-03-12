import { AccountType } from './account';

export type PeriodFilter = '7d' | '30d' | '90d' | '1y' | 'all' | 'custom';

export interface PeriodRange {
  label: string;
  value: PeriodFilter;
  startDate: string;
  endDate: string;
}
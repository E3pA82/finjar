export const colors = {
  // Primary
  primary: '#6366F1',
  primaryLight: '#818CF8',
  primaryDark: '#4F46E5',

  // Secondary
  secondary: '#0EA5E9',
  secondaryLight: '#38BDF8',
  secondaryDark: '#0284C7',

  // Semantic
  success: '#22C55E',
  successLight: '#4ADE80',
  successDark: '#16A34A',

  danger: '#EF4444',
  dangerLight: '#F87171',
  dangerDark: '#DC2626',

  warning: '#F59E0B',
  warningLight: '#FBBF24',
  warningDark: '#D97706',

  info: '#3B82F6',
  infoLight: '#60A5FA',
  infoDark: '#2563EB',

  // Backgrounds
  background: '#0F172A',
  backgroundLight: '#1E293B',
  surface: '#1E293B',
  surfaceLight: '#334155',

  // Text
  text: '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  textInverse: '#0F172A',

  // Border
  border: '#334155',
  borderLight: '#475569',

  // Income / Expense
  income: '#22C55E',
  expense: '#EF4444',

  // Whites
  white: '#FFFFFF',
  black: '#000000',

  // Account default colors
  accountColors: [
    '#6366F1', // indigo
    '#EC4899', // pink
    '#F59E0B', // amber
    '#10B981', // emerald
    '#3B82F6', // blue
    '#8B5CF6', // violet
    '#EF4444', // red
    '#06B6D4', // cyan
    '#F97316', // orange
    '#84CC16', // lime
    '#14B8A6', // teal
    '#E11D48', // rose
  ],
} as const;

export type ColorKey = keyof typeof colors;
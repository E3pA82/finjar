import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 24,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#334155',
    alignItems: 'center',
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    color: '#94A3B8',
    marginLeft: 8,
    fontWeight: '500',
  },
  amount: {
    fontSize: 38,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 4,
  },
  amountNegative: {
    color: '#EF4444',
  },
  currency: {
    fontSize: 14,
    color: '#64748B',
  },
});
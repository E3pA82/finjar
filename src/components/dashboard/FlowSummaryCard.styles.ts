import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94A3B8',
  },
  periodPills: {
    flexDirection: 'row',
    gap: 4,
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#334155',
  },
  pillActive: {
    backgroundColor: '#6366F1',
  },
  pillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94A3B8',
  },
  pillTextActive: {
    color: '#FFF',
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  item: {
    flex: 1,
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  itemIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  incomeIconBg: {
    backgroundColor: 'rgba(34,197,94,0.12)',
  },
  expenseIconBg: {
    backgroundColor: 'rgba(239,68,68,0.12)',
  },
  netIconBg: {
    backgroundColor: 'rgba(99,102,241,0.12)',
  },
  itemAmount: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 3,
  },
  itemLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
});
import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  incomeIcon: {
    backgroundColor: 'rgba(34,197,94,0.12)',
  },
  expenseIcon: {
    backgroundColor: 'rgba(239,68,68,0.12)',
  },
  info: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
  },
  reason: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F8FAFC',
    flex: 1,
  },
  autoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(99,102,241,0.12)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 6,
  },
  autoBadgeText: {
    fontSize: 10,
    color: '#818CF8',
    fontWeight: '600',
    marginLeft: 3,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  accountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
  accountDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  accountName: {
    fontSize: 12,
    color: '#94A3B8',
  },
  date: {
    fontSize: 12,
    color: '#64748B',
  },
  amountCol: {
    alignItems: 'flex-end',
    marginLeft: 10,
  },
  amount: {
    fontSize: 16,
    fontWeight: '700',
  },
  incomeAmount: {
    color: '#22C55E',
  },
  expenseAmount: {
    color: '#EF4444',
  },
});
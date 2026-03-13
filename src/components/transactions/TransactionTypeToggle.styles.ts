import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: '#334155',
  },
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
  },
  incomeActive: {
    backgroundColor: 'rgba(34,197,94,0.15)',
  },
  expenseActive: {
    backgroundColor: 'rgba(239,68,68,0.15)',
  },
  optionText: {
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 8,
    color: '#64748B',
  },
  incomeTextActive: {
    color: '#22C55E',
  },
  expenseTextActive: {
    color: '#EF4444',
  },
});
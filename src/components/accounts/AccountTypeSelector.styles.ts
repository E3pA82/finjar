import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 10,
  },
  option: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#334155',
    padding: 14,
    alignItems: 'center',
  },
  optionActive: {
    borderColor: '#6366F1',
    backgroundColor: 'rgba(99,102,241,0.08)',
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  iconCircleInactive: {
    backgroundColor: '#334155',
  },
  iconCircleActive: {
    backgroundColor: 'rgba(99,102,241,0.2)',
  },
  optionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#94A3B8',
    marginBottom: 4,
    textAlign: 'center',
  },
  optionTitleActive: {
    color: '#F8FAFC',
  },
  optionDesc: {
    fontSize: 11,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 16,
  },
});
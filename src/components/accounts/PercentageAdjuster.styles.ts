import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: {
    marginTop: 8,
  },
  label: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 14,
    height: 50,
    flex: 1,
  },
  inputError: {
    borderColor: '#EF4444',
  },
  input: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    height: '100%',
  },
  percentSign: {
    color: '#64748B',
    fontSize: 20,
    fontWeight: '700',
    marginLeft: 4,
  },
  stepper: {
    marginLeft: 10,
    gap: 4,
  },
  stepBtn: {
    width: 36,
    height: 24,
    borderRadius: 6,
    backgroundColor: '#334155',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepBtnDisabled: {
    opacity: 0.4,
  },
  remainingBar: {
    backgroundColor: '#0F172A',
    borderRadius: 10,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  remainingText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  remainingOk: {
    color: '#22C55E',
  },
  remainingWarning: {
    color: '#F59E0B',
  },
  remainingDanger: {
    color: '#EF4444',
  },
  reduceSection: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 14,
    marginTop: 4,
  },
  reduceTitle: {
    color: '#F59E0B',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  reduceTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  reduceTitleText: {
    color: '#F59E0B',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
  },
  reduceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 10,
    padding: 12,
    marginBottom: 6,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  reduceItemActive: {
    borderColor: '#6366F1',
  },
  reduceItemDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  reduceItemName: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '500',
  },
  reduceItemPct: {
    color: '#94A3B8',
    fontSize: 13,
    marginRight: 8,
  },
  previewText: {
    color: '#6366F1',
    fontSize: 12,
    fontWeight: '600',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 4,
  },
});
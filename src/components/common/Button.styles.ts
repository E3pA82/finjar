import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    height: 50,
    paddingHorizontal: 20,
  },
  primary: {
    backgroundColor: '#6366F1',
  },
  secondary: {
    backgroundColor: '#334155',
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#6366F1',
  },
  danger: {
    backgroundColor: '#EF4444',
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  disabled: {
    opacity: 0.5,
  },
  textPrimary: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  textSecondary: { color: '#F8FAFC', fontSize: 15, fontWeight: '600' },
  textOutline: { color: '#6366F1', fontSize: 15, fontWeight: '600' },
  textDanger: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  textGhost: { color: '#94A3B8', fontSize: 15, fontWeight: '600' },
  iconLeft: { marginRight: 8 },
  iconRight: { marginLeft: 8 },
});
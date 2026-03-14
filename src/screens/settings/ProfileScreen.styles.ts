import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  // Avatar
  avatarSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFF',
  },
  avatarName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  avatarEmail: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
  },
  // Sections
  sectionCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#334155',
    overflow: 'hidden',
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  rowFirst: {
    borderTopWidth: 0,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  rowInfo: {
    flex: 1,
  },
  rowLabel: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 2,
  },
  rowValue: {
    fontSize: 15,
    color: '#F8FAFC',
    fontWeight: '500',
  },
  rowChevron: {
    marginLeft: 8,
  },
  // Inline edit
  editRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  editInput: {
    flex: 1,
    backgroundColor: '#0F172A',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: '#F8FAFC',
    fontSize: 15,
    marginRight: 8,
  },
  editSaveBtn: {
    backgroundColor: '#6366F1',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  editSaveText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '600',
  },
  editCancelBtn: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  editCancelText: {
    color: '#94A3B8',
    fontSize: 13,
  },
  // Danger
  dangerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  dangerText: {
    fontSize: 15,
    color: '#EF4444',
    fontWeight: '600',
    marginLeft: 14,
    flex: 1,
  },
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  logoutText: {
    fontSize: 15,
    color: '#EF4444',
    fontWeight: '600',
    marginLeft: 14,
  },
  // Version
  version: {
    textAlign: 'center',
    color: '#475569',
    fontSize: 12,
    marginTop: 20,
    marginBottom: 10,
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1E293B',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 8,
  },
  modalDesc: {
    fontSize: 14,
    color: '#94A3B8',
    lineHeight: 20,
    marginBottom: 20,
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  modalCancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: 10,
    backgroundColor: '#334155',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCancelText: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '600',
  },
  modalDangerBtn: {
    flex: 1,
    height: 48,
    borderRadius: 10,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalDangerText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '700',
  },
  modalSuccessBtn: {
    flex: 1,
    height: 48,
    borderRadius: 10,
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalSuccessText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  container: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
    overflow: 'hidden',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  toggleInfo: {
    flex: 1,
    marginRight: 12,
  },
  toggleTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#F8FAFC',
    marginBottom: 2,
  },
  toggleDesc: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 16,
  },
  switchTrack: {
    width: 50,
    height: 28,
    borderRadius: 14,
    padding: 2,
    justifyContent: 'center',
  },
  switchTrackOff: {
    backgroundColor: '#334155',
  },
  switchTrackOn: {
    backgroundColor: '#6366F1',
  },
  switchThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFF',
  },
  switchThumbOff: {
    alignSelf: 'flex-start',
  },
  switchThumbOn: {
    alignSelf: 'flex-end',
  },
  preview: {
    borderTopWidth: 1,
    borderTopColor: '#334155',
    padding: 14,
  },
  previewTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  previewDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  previewName: {
    flex: 1,
    fontSize: 13,
    color: '#F8FAFC',
  },
  previewPct: {
    fontSize: 12,
    color: '#64748B',
    marginRight: 10,
    width: 40,
    textAlign: 'right',
  },
  previewAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: '#22C55E',
    minWidth: 80,
    textAlign: 'right',
  },
  previewTotal: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 10,
    marginTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  previewTotalLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#94A3B8',
  },
  previewTotalAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: '#F8FAFC',
  },
});
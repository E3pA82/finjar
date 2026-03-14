import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type ToastType = 'success' | 'error' | 'info';

interface ToastProps {
  visible: boolean;
  message: string;
  type?: ToastType;
  duration?: number;
  onHide: () => void;
}

const CONFIG: Record<ToastType, { bg: string; color: string; icon: string }> = {
  success: { bg: 'rgba(34,197,94,0.15)', color: '#22C55E', icon: 'checkmark-circle' },
  error: { bg: 'rgba(239,68,68,0.15)', color: '#EF4444', icon: 'alert-circle' },
  info: { bg: 'rgba(59,130,246,0.15)', color: '#3B82F6', icon: 'information-circle' },
};

export default function Toast({ visible, message, type = 'info', duration = 3000, onHide }: ToastProps) {
  const translateY = useRef(new Animated.Value(-100)).current;

  useEffect(() => {
    if (visible) {
      Animated.sequence([
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true, speed: 14, bounciness: 4 }),
        Animated.delay(duration),
        Animated.timing(translateY, { toValue: -100, duration: 300, useNativeDriver: true }),
      ]).start(() => onHide());
    }
  }, [visible]);

  if (!visible) return null;

  const cfg = CONFIG[type];

  return (
    <Animated.View style={[ts.container, { backgroundColor: cfg.bg, transform: [{ translateY }] }]}>
      <Ionicons name={cfg.icon as any} size={20} color={cfg.color} />
      <Text style={[ts.text, { color: cfg.color }]}>{message}</Text>
    </Animated.View>
  );
}

const ts = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    zIndex: 9999,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  text: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 10,
  },
});
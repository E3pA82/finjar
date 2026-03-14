import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import s from './Button.styles';

type Variant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  icon?: string;
  iconPosition?: 'left' | 'right';
  style?: any;
}

const ICON_COLORS: Record<Variant, string> = {
  primary: '#FFF',
  secondary: '#F8FAFC',
  outline: '#6366F1',
  danger: '#FFF',
  ghost: '#94A3B8',
};

export default function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  icon,
  iconPosition = 'left',
  style,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      style={[s.button, s[variant], isDisabled && s.disabled, style]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={ICON_COLORS[variant]} size="small" />
      ) : (
        <>
          {icon && iconPosition === 'left' ? (
            <Ionicons name={icon as any} size={18} color={ICON_COLORS[variant]} style={s.iconLeft} />
          ) : null}
          <Text style={s[`text${variant.charAt(0).toUpperCase() + variant.slice(1)}` as keyof typeof s]}>
            {title}
          </Text>
          {icon && iconPosition === 'right' ? (
            <Ionicons name={icon as any} size={18} color={ICON_COLORS[variant]} style={s.iconRight} />
          ) : null}
        </>
      )}
    </TouchableOpacity>
  );
}
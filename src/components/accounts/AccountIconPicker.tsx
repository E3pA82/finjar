import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ACCOUNT_ICONS, ACCOUNT_COLORS } from '../../utils/constants';
import s from './AccountIconPicker.styles';

interface AccountIconPickerProps {
  selectedIcon: string;
  selectedColor: string;
  onIconChange: (icon: string) => void;
  onColorChange: (color: string) => void;
}

export default function AccountIconPicker({
  selectedIcon,
  selectedColor,
  onIconChange,
  onColorChange,
}: AccountIconPickerProps) {
  return (
    <View style={s.container}>
      {/* Preview */}
      <View style={s.previewRow}>
        <View style={[s.previewIcon, { backgroundColor: selectedColor + '20' }]}>
          <Ionicons name={selectedIcon as any} size={24} color={selectedColor} />
        </View>
        <View>
          <Text style={s.previewLabel}>Aperçu</Text>
          <Text style={s.previewText}>
            {ACCOUNT_ICONS.find((i) => i.name === selectedIcon)?.label || selectedIcon}
          </Text>
        </View>
      </View>

      {/* Icônes */}
      <Text style={s.sectionTitle}>Icône</Text>
      <View style={s.iconGrid}>
        {ACCOUNT_ICONS.map((icon) => (
          <TouchableOpacity
            key={icon.name}
            style={[s.iconBtn, selectedIcon === icon.name && s.iconBtnActive]}
            onPress={() => onIconChange(icon.name)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={icon.name as any}
              size={22}
              color={selectedIcon === icon.name ? '#6366F1' : '#94A3B8'}
            />
          </TouchableOpacity>
        ))}
      </View>

      {/* Couleurs */}
      <Text style={s.sectionTitle}>Couleur</Text>
      <View style={s.colorGrid}>
        {ACCOUNT_COLORS.map((color) => (
          <TouchableOpacity
            key={color}
            style={[
              s.colorBtn,
              { backgroundColor: color },
              selectedColor === color && s.colorBtnActive,
            ]}
            onPress={() => onColorChange(color)}
            activeOpacity={0.7}
          >
            {selectedColor === color ? (
              <Ionicons name="checkmark" size={18} color="#FFF" />
            ) : null}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}
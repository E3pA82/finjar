import React, { useState, useEffect, useRef } from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import s from './SearchBar.styles';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export default function SearchBar({
  value,
  onChangeText,
  placeholder = 'Rechercher...',
}: SearchBarProps) {
  const [localValue, setLocalValue] = useState(value);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  function handleChange(text: string) {
    setLocalValue(text);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      onChangeText(text);
    }, 300);
  }

  function handleClear() {
    setLocalValue('');
    onChangeText('');
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
  }

  return (
    <View style={s.container}>
      <Ionicons name="search-outline" size={20} color="#64748B" style={s.icon} />
      <TextInput
        style={s.input}
        placeholder={placeholder}
        placeholderTextColor="#64748B"
        value={localValue}
        onChangeText={handleChange}
        autoCorrect={false}
        autoCapitalize="none"
      />
      {localValue.length > 0 ? (
        <TouchableOpacity style={s.clearBtn} onPress={handleClear}>
          <Ionicons name="close-circle" size={20} color="#64748B" />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}
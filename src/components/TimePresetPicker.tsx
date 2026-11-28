import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors, fontSizes } from '../theme';
import { PixelInput } from './PixelInput';
import { formatTime } from '../utils/date';
import { isValidTime } from '../utils/validation';

const TIME_PRESETS = [
  { label: 'Morning', value: '08:00', icon: '🌅' },
  { label: 'Noon', value: '12:00', icon: '☀️' },
  { label: 'Evening', value: '18:00', icon: '🌇' },
  { label: 'Night', value: '21:00', icon: '🌙' },
];

interface TimePresetPickerProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export function TimePresetPicker({ value, onChange, error }: TimePresetPickerProps) {
  const preview = isValidTime(value) ? formatTime(value) : null;

  return (
    <View style={styles.container}>
      <View style={styles.presetRow}>
        {TIME_PRESETS.map(preset => {
          const active = value === preset.value;
          return (
            <Pressable
              key={preset.value}
              onPress={() => onChange(preset.value)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={styles.chipIcon}>{preset.icon}</Text>
              <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>
                {preset.label}
              </Text>
              <Text style={[styles.chipTime, active && styles.chipTimeActive]}>
                {preset.value}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <PixelInput
        label={preview ? `SCHEDULED TIME (${preview})` : 'SCHEDULED TIME (24H)'}
        icon="⏰"
        placeholder="HH:MM (e.g. 08:00)"
        value={value}
        onChangeText={onChange}
        autoCapitalize="none"
        keyboardType="numbers-and-punctuation"
        maxLength={5}
        error={error}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flex: 1,
    minWidth: 70,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 4,
    paddingVertical: 8,
    paddingHorizontal: 6,
    gap: 2,
  },
  chipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryBg,
  },
  chipIcon: {
    fontSize: 14,
  },
  chipLabel: {
    color: colors.textSecondary,
    fontSize: 10,
    fontWeight: '800',
  },
  chipLabelActive: {
    color: colors.primaryLight,
  },
  chipTime: {
    color: colors.textMuted,
    fontSize: fontSizes.xs,
    fontFamily: 'monospace',
    fontWeight: '700',
  },
  chipTimeActive: {
    color: colors.primary,
  },
});

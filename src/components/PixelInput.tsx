import React from 'react';
import { TextInput as RNTextInput, View, Text, StyleSheet, TextInputProps } from 'react-native';
import { colors, fontSizes } from '../theme';

interface PixelInputProps extends TextInputProps {
  label?: string;
  error?: string;
  icon?: string;
}

export function PixelInput({ label, error, icon, style, ...props }: PixelInputProps) {
  return (
    <View style={styles.wrapper}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.container, error && styles.errorBorder]}>
        {icon && <Text style={styles.icon}>{icon}</Text>}
        <RNTextInput
          style={[styles.input, style]}
          placeholderTextColor={colors.textMuted}
          {...props}
        />
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  label: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 3,
    borderColor: colors.border,
    borderRadius: 4,
    paddingHorizontal: 14,
    gap: 10,
  },
  errorBorder: {
    borderColor: colors.red,
  },
  icon: {
    fontSize: 18,
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: fontSizes.lg,
    paddingVertical: 13,
    fontWeight: '500',
  },
  error: {
    color: colors.red,
    fontSize: fontSizes.xs,
    fontWeight: '600',
  },
});

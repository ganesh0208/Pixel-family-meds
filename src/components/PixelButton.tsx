import React, { useRef } from 'react';
import { Pressable, Text, StyleSheet, Animated, ViewStyle, TextStyle } from 'react-native';
import { colors } from '../theme';

interface PixelButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  disabled?: boolean;
  icon?: string;
  style?: ViewStyle;
}

export function PixelButton({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  icon,
  style,
}: PixelButtonProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 6,
    }).start();
  };

  const buttonStyle = variantStyles[variant] ?? variantStyles.primary;

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        style={[
          styles.base,
          buttonStyle.container,
          disabled && styles.disabled,
          style,
        ]}
      >
        {icon && <Text style={styles.icon}>{icon}</Text>}
        <Text style={[styles.text, buttonStyle.text]}>{title}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 4,
    borderWidth: 3,
    gap: 8,
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontWeight: '900',
    fontSize: 15,
    letterSpacing: 0.5,
  },
  icon: {
    fontSize: 18,
  },
});

const variantStyles: Record<string, { container: ViewStyle; text: TextStyle }> = {
  primary: {
    container: {
      backgroundColor: colors.gold,
      borderColor: colors.pixelBorder,
      shadowColor: colors.goldDark,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.4,
      shadowRadius: 0,
      elevation: 4,
    },
    text: { color: colors.pixelBorder },
  },
  secondary: {
    container: {
      backgroundColor: colors.surface,
      borderColor: colors.borderLight,
    },
    text: { color: colors.text },
  },
  ghost: {
    container: {
      backgroundColor: 'transparent',
      borderColor: 'transparent',
      borderWidth: 0,
    },
    text: { color: colors.textSecondary },
  },
  danger: {
    container: {
      backgroundColor: colors.red,
      borderColor: colors.redDark,
    },
    text: { color: colors.white },
  },
};

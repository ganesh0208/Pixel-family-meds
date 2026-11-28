import { Platform } from 'react-native';

/**
 * Font families.
 * pixel = monospace (retro RPG headings).
 * body  = system default (readable content).
 */
export const fonts = {
  pixel: Platform.select({
    ios: 'Courier',
    android: 'monospace',
    default: 'monospace',
  }) as string,
  body: undefined as string | undefined, // system default
};

export const fontSizes = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  xxl: 22,
  title: 28,
  hero: 36,
} as const;

export const fontWeights = {
  regular: '400' as const,
  medium: '500' as const,
  semiBold: '600' as const,
  bold: '700' as const,
  extraBold: '800' as const,
  black: '900' as const,
};

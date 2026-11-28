import React from 'react';
import { View, StyleSheet } from 'react-native';
import { getAvatar, getAvatarColor, type AvatarDefinition } from '../utils/avatars';
import { colors } from '../theme';

interface PixelAvatarProps {
  avatarId: string;
  size?: number;
  showShadow?: boolean;
}

/**
 * Renders a pixel-art avatar from a character grid.
 * Each cell becomes a colored square, transparent cells are skipped.
 */
export function PixelAvatar({ avatarId, size = 48, showShadow = true }: PixelAvatarProps) {
  const avatar = getAvatar(avatarId);
  const rows = avatar.grid.length;
  const cols = Math.max(...avatar.grid.map(r => r.length));
  const cellSize = Math.floor(size / Math.max(rows, cols));
  const totalWidth = cellSize * cols;
  const totalHeight = cellSize * rows;

  return (
    <View style={[
      styles.wrapper,
      { width: totalWidth, height: totalHeight },
      showShadow && styles.shadow,
    ]}>
      {avatar.grid.map((row, y) => (
        <View key={y} style={styles.row}>
          {row.split('').map((char, x) => {
            const color = getAvatarColor(avatar, char);
            return (
              <View
                key={`${y}-${x}`}
                style={[
                  {
                    width: cellSize,
                    height: cellSize,
                    backgroundColor: color ?? 'transparent',
                  },
                  color ? styles.pixel : undefined,
                ]}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
  },
  shadow: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  row: {
    flexDirection: 'row',
  },
  pixel: {
    // Optional: subtle border for retro grid look
  },
});

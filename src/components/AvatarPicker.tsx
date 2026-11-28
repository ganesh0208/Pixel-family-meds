import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors, fontSizes } from '../theme';
import { PixelAvatar } from './PixelAvatar';
import { AVATARS, type AvatarDefinition } from '../utils/avatars';

const COLUMNS = 3;

interface AvatarPickerProps {
  selectedId: string;
  onSelect: (id: string) => void;
}

export function AvatarPicker({ selectedId, onSelect }: AvatarPickerProps) {
  const rows: (AvatarDefinition | null)[][] = [];
  for (let i = 0; i < AVATARS.length; i += COLUMNS) {
    const row: (AvatarDefinition | null)[] = AVATARS.slice(i, i + COLUMNS);
    while (row.length < COLUMNS) row.push(null);
    rows.push(row);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>CHOOSE YOUR HERO</Text>
      <View style={styles.grid}>
        {rows.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {row.map((avatar, colIndex) => {
              if (!avatar) {
                return <View key={`empty-${colIndex}`} style={styles.spacer} />;
              }
              const isSelected = avatar.id === selectedId;
              return (
                <Pressable
                  key={avatar.id}
                  onPress={() => onSelect(avatar.id)}
                  style={[styles.cell, isSelected && styles.cellSelected]}
                >
                  <PixelAvatar avatarId={avatar.id} size={40} showShadow={isSelected} />
                  <Text
                    style={[styles.name, isSelected && styles.nameSelected]}
                    numberOfLines={1}
                  >
                    {avatar.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  label: {
    color: colors.textSecondary,
    fontSize: fontSizes.xs,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  grid: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 4,
    backgroundColor: colors.surface,
    borderWidth: 3,
    borderColor: colors.border,
    borderRadius: 4,
  },
  spacer: {
    flex: 1,
    borderWidth: 3,
    borderColor: 'transparent',
    paddingHorizontal: 4,
  },
  cellSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryBg,
  },
  name: {
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  nameSelected: {
    color: colors.primary,
  },
});

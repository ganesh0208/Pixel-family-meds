import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, StyleSheet, Animated } from 'react-native';
import { colors, fontSizes } from '../theme';
import { formatTime, getDoseStatus } from '../utils/date';

interface MedicineCardProps {
  name: string;
  ownerName: string;
  scheduledTime: string;
  isDone: boolean;
  isOwn?: boolean;
  onToggle: () => void;
  onEdit?: () => void;
  completedByName?: string | null;
}

export function MedicineCard({
  name,
  ownerName,
  scheduledTime,
  isDone,
  isOwn = true,
  onToggle,
  onEdit,
  completedByName,
}: MedicineCardProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const checkAnim = useRef(new Animated.Value(isDone ? 1 : 0)).current;
  const status = getDoseStatus(scheduledTime, isDone);

  useEffect(() => {
    Animated.spring(checkAnim, {
      toValue: isDone ? 1 : 0,
      useNativeDriver: true,
      speed: 30,
      bounciness: 10,
    }).start();
  }, [isDone, checkAnim]);

  const handlePress = () => {
    if (!isOwn) return;
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 0.96,
        useNativeDriver: true,
        speed: 80,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        speed: 40,
        bounciness: 12,
      }),
    ]).start();

    onToggle();
  };

  const statusConfig = {
    taken: { color: colors.taken, label: 'TAKEN ✓' },
    overdue: { color: colors.overdue, label: 'OVERDUE' },
    pending: { color: colors.pending, label: 'DUE SOON' },
    upcoming: { color: colors.blue, label: 'UPCOMING' },
  }[status];

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        style={[
          styles.card,
          isDone && styles.cardDone,
          status === 'overdue' && styles.cardOverdue,
          !isOwn && styles.cardReadOnly,
        ]}
        onPress={handlePress}
        disabled={!isOwn}
      >
        <View
          style={[
            styles.checkbox,
            isDone && styles.checkboxDone,
            !isOwn && !isDone && styles.checkboxLocked,
          ]}
        >
          {!isOwn && !isDone ? (
            <Text style={styles.lockIcon}>🔒</Text>
          ) : (
            <Animated.Text
              style={[
                styles.checkIcon,
                {
                  transform: [{ scale: checkAnim }],
                  opacity: checkAnim,
                },
              ]}
            >
              ✦
            </Animated.Text>
          )}
        </View>
        <View style={styles.info}>
          <Text style={[styles.name, isDone && styles.nameDone]} numberOfLines={1}>
            {name}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {ownerName} · {formatTime(scheduledTime)}
            {isDone && completedByName && completedByName !== ownerName
              ? ` · by ${completedByName}`
              : ''}
          </Text>
        </View>
        <View style={styles.rightCol}>
          <View style={[styles.statusBadge, { backgroundColor: statusConfig.color + '22' }]}>
            <Text style={[styles.statusText, { color: statusConfig.color }]}>
              {statusConfig.label}
            </Text>
          </View>
          {isOwn && onEdit && (
            <Pressable
              onPress={onEdit}
              hitSlop={8}
              style={styles.editButton}
            >
              <Text style={styles.editText}>✏️</Text>
            </Pressable>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderWidth: 3,
    borderColor: colors.border,
    borderRadius: 4,
    padding: 14,
  },
  cardDone: {
    backgroundColor: colors.primaryBg,
    borderColor: colors.primaryDark,
  },
  cardOverdue: {
    borderColor: colors.redDark,
    backgroundColor: 'rgba(248, 113, 113, 0.08)',
  },
  cardReadOnly: {
    opacity: 0.9,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 4,
    borderWidth: 3,
    borderColor: colors.borderLight,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  checkboxLocked: {
    borderColor: colors.border,
    backgroundColor: colors.bgLight,
  },
  lockIcon: {
    fontSize: 12,
  },
  checkIcon: {
    fontSize: 16,
    color: colors.bg,
    fontWeight: '900',
  },
  info: {
    flex: 1,
    gap: 3,
  },
  name: {
    color: colors.text,
    fontSize: fontSizes.md,
    fontWeight: '800',
  },
  nameDone: {
    textDecorationLine: 'line-through',
    color: colors.textSecondary,
  },
  meta: {
    color: colors.textMuted,
    fontSize: fontSizes.xs,
  },
  rightCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  editButton: {
    width: 28,
    height: 28,
    borderRadius: 3,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editText: {
    fontSize: 12,
  },
});

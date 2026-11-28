import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors, fontSizes } from '../theme';
import { PixelAvatar } from './PixelAvatar';
import { ProgressBar } from './ProgressBar';
import { XP_PER_LEVEL } from '../utils/gamification';
import type { MemberWithProfile } from '../types';

interface MemberCardProps {
  member: MemberWithProfile;
  doneCount: number;
  totalCount: number;
  isCurrentUser: boolean;
  onPress?: () => void;
}

export function MemberCard({
  member,
  doneCount,
  totalCount,
  isCurrentUser,
  onPress,
}: MemberCardProps) {
  const percent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  const level = Math.floor(member.profile.xp / XP_PER_LEVEL) + 1;
  const streak = member.profile.streak_current;

  const content = (
    <View style={[styles.card, isCurrentUser && styles.cardHighlight]}>
      <View style={styles.avatarContainer}>
        <PixelAvatar avatarId={member.profile.avatar} size={44} />
        {isCurrentUser && <View style={styles.youDot} />}
      </View>
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>
            {member.profile.display_name}
          </Text>
          {isCurrentUser && (
            <View style={styles.youBadge}>
              <Text style={styles.youText}>YOU</Text>
            </View>
          )}
          {member.role === 'admin' && (
            <Text style={styles.roleBadge}>👑</Text>
          )}
        </View>
        <View style={styles.statsRow}>
          <Text style={styles.stats}>
            {doneCount}/{totalCount} quests
          </Text>
          <Text style={styles.levelBadge}>LV {level}</Text>
          {streak > 0 && <Text style={styles.streakBadge}>🔥 {streak}d</Text>}
        </View>
        <ProgressBar
          percent={percent}
          height={6}
          color={percent === 100 && totalCount > 0 ? colors.primary : colors.gold}
        />
      </View>
      <Text style={[styles.percent, percent === 100 && totalCount > 0 && styles.percentDone]}>
        {percent}%
      </Text>
    </View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => pressed && styles.pressed}>
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.85,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderWidth: 3,
    borderColor: colors.border,
    borderRadius: 4,
    padding: 12,
  },
  cardHighlight: {
    borderColor: colors.primaryDark,
    backgroundColor: colors.primaryBg,
  },
  avatarContainer: {
    position: 'relative',
  },
  youDot: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.primaryBg,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    color: colors.text,
    fontSize: fontSizes.md,
    fontWeight: '800',
    flexShrink: 1,
  },
  youBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 2,
  },
  youText: {
    color: colors.bg,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  roleBadge: {
    fontSize: 12,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stats: {
    color: colors.textMuted,
    fontSize: fontSizes.xs,
  },
  levelBadge: {
    color: colors.purple,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  streakBadge: {
    color: colors.coral,
    fontSize: 10,
    fontWeight: '800',
  },
  percent: {
    color: colors.gold,
    fontWeight: '900',
    fontSize: fontSizes.lg,
  },
  percentDone: {
    color: colors.primary,
  },
});

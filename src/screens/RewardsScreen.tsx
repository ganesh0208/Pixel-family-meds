import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { colors, fontSizes } from '../theme';
import { PixelAvatar, ProgressBar } from '../components';
import { computeMemberStats, computeAchievements } from '../utils/gamification';
import { formatWeekdayShort, getToday } from '../utils/date';
import type { DoseLog, Medicine, MemberWithProfile } from '../types';

interface RewardsScreenProps {
  userId: string;
  members: MemberWithProfile[];
  medicines: Medicine[];
  logs: DoseLog[];
}

export function RewardsScreen({
  userId,
  members,
  medicines,
  logs,
}: RewardsScreenProps) {
  const currentMember = members.find(m => m.user_id === userId);
  const todayStr = getToday();

  const stats = useMemo(
    () => computeMemberStats(userId, medicines, logs),
    [userId, medicines, logs]
  );

  const partyCompleteToday = useMemo(() => {
    if (medicines.length === 0) return false;
    return medicines.every(m =>
      logs.some(l => l.medicine_id === m.id && l.scheduled_date === todayStr && !!l.completed_at)
    );
  }, [medicines, logs, todayStr]);

  const achievements = useMemo(
    () => computeAchievements(stats, members.length, partyCompleteToday),
    [stats, members.length, partyCompleteToday]
  );

  const leaderboard = useMemo(() => {
    return [...members].sort((a, b) => {
      if (b.profile.xp !== a.profile.xp) return b.profile.xp - a.profile.xp;
      return b.profile.streak_current - a.profile.streak_current;
    });
  }, [members]);

  const unlockedCount = achievements.filter(a => a.unlocked).length;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={styles.kicker}>HERO PROGRESSION</Text>
          <Text style={styles.title}>Guild Hall & Rewards</Text>
        </View>

        {/* Hero Level Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <PixelAvatar avatarId={currentMember?.profile.avatar ?? 'knight'} size={60} />
            <View style={styles.heroInfo}>
              <Text style={styles.heroName}>
                {currentMember?.profile.display_name ?? 'Hero'}
              </Text>
              <Text style={styles.heroLevel}>
                LV.{stats.level} · {stats.levelTitle.toUpperCase()}
              </Text>
              <Text style={styles.heroXpTotal}>{stats.xp} TOTAL XP</Text>
            </View>
          </View>
          <View style={styles.xpBarWrap}>
            <View style={styles.xpRow}>
              <Text style={styles.xpLabel}>NEXT LEVEL PROGRESS</Text>
              <Text style={styles.xpValue}>
                {stats.xpInLevel}/{stats.xpForNextLevel} XP
              </Text>
            </View>
            <ProgressBar
              percent={Math.round((stats.xpInLevel / stats.xpForNextLevel) * 100)}
              height={12}
              color={colors.gold}
              backgroundColor={colors.surface}
            />
          </View>
        </View>

        {/* Stat Tiles */}
        <View style={styles.statsGrid}>
          <View style={styles.statTile}>
            <Text style={styles.statIcon}>🔥</Text>
            <Text style={styles.statVal}>{stats.streakCurrent}d</Text>
            <Text style={styles.statLabel}>CURRENT STREAK</Text>
          </View>
          <View style={styles.statTile}>
            <Text style={styles.statIcon}>⚡</Text>
            <Text style={styles.statVal}>{stats.streakBest}d</Text>
            <Text style={styles.statLabel}>BEST STREAK</Text>
          </View>
          <View style={styles.statTile}>
            <Text style={styles.statIcon}>🧪</Text>
            <Text style={styles.statVal}>{stats.totalTaken}</Text>
            <Text style={styles.statLabel}>30D DOSES</Text>
          </View>
        </View>

        {/* 7-Day Quest Log */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>📅 7-DAY QUEST LOG</Text>
          <View style={styles.weekRow}>
            {stats.last7Days.map(day => {
              const isToday = day.date === todayStr;
              const boxColor =
                day.total === 0
                  ? colors.surface
                  : day.percent === 100
                  ? colors.primary
                  : day.done > 0
                  ? colors.gold
                  : colors.redDark + '55';

              return (
                <View key={day.date} style={styles.dayCol}>
                  <View
                    style={[
                      styles.dayBox,
                      { backgroundColor: boxColor },
                      isToday && styles.dayBoxToday,
                    ]}
                  >
                    <Text style={styles.dayBoxText}>
                      {day.total === 0 ? '·' : day.percent === 100 ? '✓' : `${day.done}`}
                    </Text>
                  </View>
                  <Text style={[styles.dayLabel, isToday && styles.dayLabelToday]}>
                    {formatWeekdayShort(day.date)}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Party Leaderboard */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>🏆 PARTY LEADERBOARD</Text>
          <View style={styles.leaderList}>
            {leaderboard.map((member, index) => {
              const isYou = member.user_id === userId;
              return (
                <View
                  key={member.user_id}
                  style={[styles.leaderRow, isYou && styles.leaderRowYou]}
                >
                  <Text style={styles.rank}>#{index + 1}</Text>
                  <PixelAvatar avatarId={member.profile.avatar} size={32} showShadow={false} />
                  <View style={styles.leaderInfo}>
                    <Text style={styles.leaderName} numberOfLines={1}>
                      {member.profile.display_name} {isYou ? '(You)' : ''}
                    </Text>
                    <Text style={styles.leaderMeta}>
                      🔥 {member.profile.streak_current}d streak
                    </Text>
                  </View>
                  <Text style={styles.leaderXp}>{member.profile.xp} XP</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Achievements */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>🎖️ BADGES & ACHIEVEMENTS</Text>
          <Text style={styles.sectionCount}>
            {unlockedCount}/{achievements.length}
          </Text>
        </View>
        <View style={styles.badgeList}>
          {achievements.map(badge => (
            <View
              key={badge.id}
              style={[
                styles.badgeCard,
                badge.unlocked ? styles.badgeUnlocked : styles.badgeLocked,
              ]}
            >
              <Text style={[styles.badgeIcon, !badge.unlocked && styles.badgeIconLocked]}>
                {badge.icon}
              </Text>
              <View style={styles.badgeInfo}>
                <Text style={styles.badgeTitle}>{badge.title}</Text>
                <Text style={styles.badgeDesc}>{badge.description}</Text>
              </View>
              <View
                style={[
                  styles.badgeStatus,
                  badge.unlocked ? styles.badgeStatusDone : styles.badgeStatusPending,
                ]}
              >
                <Text
                  style={[
                    styles.badgeStatusText,
                    { color: badge.unlocked ? colors.primary : colors.textMuted },
                  ]}
                >
                  {badge.unlocked ? 'UNLOCKED' : badge.progressText}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scroll: {
    padding: 16,
    paddingBottom: 36,
    gap: 14,
  },
  header: {
    gap: 2,
  },
  kicker: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
    fontFamily: 'monospace',
  },
  title: {
    color: colors.text,
    fontSize: fontSizes.xxl,
    fontWeight: '900',
  },
  heroCard: {
    backgroundColor: colors.card,
    borderWidth: 3,
    borderColor: colors.goldDark,
    borderRadius: 4,
    padding: 16,
    gap: 14,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  heroInfo: {
    flex: 1,
    gap: 3,
  },
  heroName: {
    color: colors.text,
    fontSize: fontSizes.xl,
    fontWeight: '900',
  },
  heroLevel: {
    color: colors.gold,
    fontSize: fontSizes.xs,
    fontWeight: '900',
    letterSpacing: 1,
  },
  heroXpTotal: {
    color: colors.primaryLight,
    fontSize: fontSizes.sm,
    fontWeight: '800',
    fontFamily: 'monospace',
  },
  xpBarWrap: {
    gap: 6,
  },
  xpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  xpLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  xpValue: {
    color: colors.goldLight,
    fontSize: 10,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  statTile: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 3,
    borderColor: colors.border,
    borderRadius: 4,
    padding: 12,
    alignItems: 'center',
    gap: 4,
  },
  statIcon: {
    fontSize: 20,
  },
  statVal: {
    color: colors.text,
    fontSize: fontSizes.xl,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  statLabel: {
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  sectionCard: {
    backgroundColor: colors.card,
    borderWidth: 3,
    borderColor: colors.border,
    borderRadius: 4,
    padding: 14,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  sectionTitle: {
    color: colors.gold,
    fontSize: fontSizes.sm,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  sectionCount: {
    color: colors.textMuted,
    fontSize: fontSizes.sm,
    fontWeight: '800',
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  dayCol: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  dayBox: {
    width: '100%',
    aspectRatio: 1,
    maxWidth: 40,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayBoxToday: {
    borderColor: colors.gold,
  },
  dayBoxText: {
    color: colors.bg,
    fontWeight: '900',
    fontSize: fontSizes.sm,
  },
  dayLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
  },
  dayLabelToday: {
    color: colors.gold,
    fontWeight: '900',
  },
  leaderList: {
    gap: 8,
  },
  leaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 4,
    padding: 10,
  },
  leaderRowYou: {
    borderColor: colors.primaryDark,
    backgroundColor: colors.primaryBg,
  },
  rank: {
    color: colors.gold,
    fontWeight: '900',
    fontSize: fontSizes.md,
    fontFamily: 'monospace',
    width: 26,
  },
  leaderInfo: {
    flex: 1,
    gap: 1,
  },
  leaderName: {
    color: colors.text,
    fontSize: fontSizes.sm,
    fontWeight: '800',
  },
  leaderMeta: {
    color: colors.textMuted,
    fontSize: fontSizes.xs,
  },
  leaderXp: {
    color: colors.goldLight,
    fontWeight: '900',
    fontSize: fontSizes.sm,
    fontFamily: 'monospace',
  },
  badgeList: {
    gap: 8,
  },
  badgeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 3,
    borderRadius: 4,
    padding: 12,
  },
  badgeUnlocked: {
    backgroundColor: colors.primaryBg,
    borderColor: colors.primaryDark,
  },
  badgeLocked: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    opacity: 0.72,
  },
  badgeIcon: {
    fontSize: 26,
  },
  badgeIconLocked: {
    opacity: 0.5,
  },
  badgeInfo: {
    flex: 1,
    gap: 2,
  },
  badgeTitle: {
    color: colors.text,
    fontSize: fontSizes.md,
    fontWeight: '800',
  },
  badgeDesc: {
    color: colors.textSecondary,
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },
  badgeStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 3,
  },
  badgeStatusDone: {
    backgroundColor: colors.primary + '22',
  },
  badgeStatusPending: {
    backgroundColor: colors.surface,
  },
  badgeStatusText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
});

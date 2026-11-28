import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  Animated, Pressable, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { colors, fontSizes } from '../theme';
import {
  PixelButton, QuestHero, MemberCard,
  MedicineCard, InviteCard, PixelAvatar,
} from '../components';
import { getToday, formatDateLong } from '../utils/date';
import { XP_PER_LEVEL } from '../utils/gamification';
import type { Family, MemberWithProfile, Medicine, DoseLog } from '../types';

interface DashboardScreenProps {
  userId: string;
  family: Family;
  members: MemberWithProfile[];
  medicines: Medicine[];
  logs: DoseLog[];
  onToggleDose: (medicineId: string) => Promise<void>;
  onOpenAddMedicine: () => void;
  onOpenEditMedicine: (medicine: Medicine) => void;
  onOpenQuestsForMember: (memberUserId: string | null) => void;
  onOpenRewards: () => void;
  onRefresh: () => void;
}

export function DashboardScreen({
  userId,
  family,
  members,
  medicines,
  logs,
  onToggleDose,
  onOpenAddMedicine,
  onOpenEditMedicine,
  onOpenQuestsForMember,
  onOpenRewards,
  onRefresh,
}: DashboardScreenProps) {
  const [refreshing, setRefreshing] = useState(false);

  const todayStr = getToday();
  const currentMember = members.find(m => m.user_id === userId);
  const currentLevel = currentMember
    ? Math.floor(currentMember.profile.xp / XP_PER_LEVEL) + 1
    : 1;

  const completed = medicines.filter(m =>
    logs.some(l => l.medicine_id === m.id && l.scheduled_date === todayStr && !!l.completed_at)
  ).length;

  // Show pending/overdue items first on dashboard
  const prioritizedMedicines = useMemo(() => {
    return [...medicines].sort((a, b) => {
      const aDone = logs.some(
        l => l.medicine_id === a.id && l.scheduled_date === todayStr && !!l.completed_at
      );
      const bDone = logs.some(
        l => l.medicine_id === b.id && l.scheduled_date === todayStr && !!l.completed_at
      );
      if (aDone !== bDone) return aDone ? 1 : -1;
      return a.scheduled_time.localeCompare(b.scheduled_time);
    });
  }, [medicines, logs, todayStr]);

  // Entrance animation
  const fadeAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 450,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    onRefresh();
    setTimeout(() => setRefreshing(false), 700);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.logo}>PIXEL FAMILY MEDS</Text>
              <Text style={styles.familyName}>{family.name}</Text>
            </View>
            <Pressable onPress={onOpenRewards} style={styles.heroPill}>
              <PixelAvatar
                avatarId={currentMember?.profile.avatar ?? 'knight'}
                size={26}
                showShadow={false}
              />
              <View>
                <Text style={styles.heroPillLv}>LV {currentLevel}</Text>
                <Text style={styles.heroPillXp}>
                  {currentMember?.profile.xp ?? 0} XP
                </Text>
              </View>
            </Pressable>
          </View>

          {/* Quest hero stats */}
          <QuestHero
            completed={completed}
            total={medicines.length}
            dateLabel={formatDateLong(todayStr)}
          />

          {/* Party members */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🛡️ YOUR PARTY</Text>
            <Text style={styles.sectionCount}>{members.length}</Text>
          </View>
          {members.map(member => {
            const own = medicines.filter(m => m.owner_user_id === member.user_id);
            const done = own.filter(m =>
              logs.some(
                l => l.medicine_id === m.id && l.scheduled_date === todayStr && !!l.completed_at
              )
            ).length;
            return (
              <MemberCard
                key={member.user_id}
                member={member}
                doneCount={done}
                totalCount={own.length}
                isCurrentUser={member.user_id === userId}
                onPress={() => onOpenQuestsForMember(member.user_id)}
              />
            );
          })}

          {/* Medicine checklist */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>📋 TODAY'S QUESTS</Text>
            <Pressable onPress={() => onOpenQuestsForMember(null)}>
              <Text style={styles.viewAllLink}>
                {completed}/{medicines.length} · VIEW ALL →
              </Text>
            </Pressable>
          </View>

          {medicines.length === 0 && (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyEmoji}>🗡️</Text>
              <Text style={styles.emptyTitle}>No quests yet</Text>
              <Text style={styles.emptyText}>
                Add your first scheduled medicine to begin your adventure!
              </Text>
            </View>
          )}

          {prioritizedMedicines.slice(0, 6).map(m => {
            const member = members.find(x => x.user_id === m.owner_user_id);
            const todayLog = logs.find(
              l => l.medicine_id === m.id && l.scheduled_date === todayStr
            );
            const isDone = !!todayLog?.completed_at;
            const completer = todayLog?.completed_by
              ? members.find(x => x.user_id === todayLog.completed_by)?.profile.display_name
              : null;
            return (
              <MedicineCard
                key={m.id}
                name={m.name}
                ownerName={member?.profile.display_name ?? 'Family member'}
                scheduledTime={m.scheduled_time}
                isDone={isDone}
                isOwn={m.owner_user_id === userId}
                completedByName={completer}
                onToggle={() => onToggleDose(m.id)}
                onEdit={
                  m.owner_user_id === userId
                    ? () => onOpenEditMedicine(m)
                    : undefined
                }
              />
            );
          })}

          {prioritizedMedicines.length > 6 && (
            <PixelButton
              title={`VIEW ALL ${prioritizedMedicines.length} QUESTS`}
              variant="secondary"
              onPress={() => onOpenQuestsForMember(null)}
            />
          )}

          <PixelButton
            title="➕  ADD A QUEST"
            variant="secondary"
            onPress={onOpenAddMedicine}
          />

          {/* Invite code card */}
          <InviteCard code={family.invite_code} />

          {/* Footer disclaimer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              ⚠️ This records self-reported status, not proof of ingestion.
              Follow your prescription and ask a professional if unsure.
            </Text>
          </View>
        </Animated.View>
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
    paddingTop: 12,
    paddingBottom: 36,
  },
  content: {
    gap: 12,
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
    gap: 12,
  },
  headerLeft: {
    flex: 1,
    gap: 2,
  },
  logo: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
    fontFamily: 'monospace',
  },
  familyName: {
    color: colors.text,
    fontSize: fontSizes.xxl,
    fontWeight: '900',
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: colors.goldDark,
    borderRadius: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  heroPillLv: {
    color: colors.gold,
    fontSize: 10,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  heroPillXp: {
    color: colors.textSecondary,
    fontSize: 9,
    fontWeight: '700',
    fontFamily: 'monospace',
  },

  // Sections
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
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
  viewAllLink: {
    color: colors.primaryLight,
    fontSize: fontSizes.xs,
    fontWeight: '800',
    letterSpacing: 0.5,
  },

  // Empty
  emptyCard: {
    backgroundColor: colors.card,
    borderWidth: 3,
    borderColor: colors.border,
    borderRadius: 4,
    padding: 24,
    alignItems: 'center',
    gap: 8,
    borderStyle: 'dashed',
  },
  emptyEmoji: {
    fontSize: 32,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: fontSizes.lg,
    fontWeight: '800',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: fontSizes.sm,
    textAlign: 'center',
  },

  // Footer
  footer: {
    marginTop: 4,
    padding: 12,
    backgroundColor: colors.surface,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  footerText: {
    color: colors.textMuted,
    fontSize: fontSizes.xs,
    lineHeight: 16,
    textAlign: 'center',
  },
});

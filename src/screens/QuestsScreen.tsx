import React, { useState, useMemo } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  Pressable, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { colors, fontSizes } from '../theme';
import { MedicineCard, PixelButton, PixelAvatar } from '../components';
import { getToday, getDoseStatus, formatDateLong } from '../utils/date';
import type { Medicine, DoseLog, MemberWithProfile } from '../types';

interface QuestsScreenProps {
  userId: string;
  members: MemberWithProfile[];
  medicines: Medicine[];
  logs: DoseLog[];
  initialFilterUserId?: string | null;
  onToggleDose: (medicineId: string) => Promise<void>;
  onOpenAddMedicine: () => void;
  onOpenEditMedicine: (medicine: Medicine) => void;
  onRefresh: () => void;
}

export function QuestsScreen({
  userId,
  members,
  medicines,
  logs,
  initialFilterUserId = null,
  onToggleDose,
  onOpenAddMedicine,
  onOpenEditMedicine,
  onRefresh,
}: QuestsScreenProps) {
  const [filterUserId, setFilterUserId] = useState<string | null>(initialFilterUserId);
  const [refreshing, setRefreshing] = useState(false);

  // Sync if navigated here with a specific member filter
  React.useEffect(() => {
    if (initialFilterUserId !== undefined) {
      setFilterUserId(initialFilterUserId);
    }
  }, [initialFilterUserId]);

  const todayStr = getToday();

  const filteredMeds = useMemo(() => {
    const base = filterUserId
      ? medicines.filter(m => m.owner_user_id === filterUserId)
      : medicines;

    // Sort: incomplete (overdue/pending/upcoming) first by time, then taken by time
    return [...base].sort((a, b) => {
      const aDone = logs.some(
        l => l.medicine_id === a.id && l.scheduled_date === todayStr && !!l.completed_at
      );
      const bDone = logs.some(
        l => l.medicine_id === b.id && l.scheduled_date === todayStr && !!l.completed_at
      );
      if (aDone !== bDone) return aDone ? 1 : -1;
      return a.scheduled_time.localeCompare(b.scheduled_time);
    });
  }, [medicines, logs, filterUserId, todayStr]);

  const stats = useMemo(() => {
    let taken = 0;
    let overdue = 0;
    let pending = 0;
    for (const m of filteredMeds) {
      const isDone = logs.some(
        l => l.medicine_id === m.id && l.scheduled_date === todayStr && !!l.completed_at
      );
      const status = getDoseStatus(m.scheduled_time, isDone);
      if (status === 'taken') taken++;
      else if (status === 'overdue') overdue++;
      else pending++;
    }
    return { taken, overdue, pending };
  }, [filteredMeds, logs, todayStr]);

  const handleRefresh = () => {
    setRefreshing(true);
    onRefresh();
    setTimeout(() => setRefreshing(false), 600);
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
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.kicker}>DAILY QUEST LOG</Text>
            <Text style={styles.title}>Medicine Checklist</Text>
            <Text style={styles.subtitle}>{formatDateLong(todayStr)}</Text>
          </View>
          <PixelButton
            title="+ NEW"
            onPress={onOpenAddMedicine}
            style={styles.headerBtn}
          />
        </View>

        {/* Member filter pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          <Pressable
            onPress={() => setFilterUserId(null)}
            style={[styles.filterPill, filterUserId === null && styles.filterPillActive]}
          >
            <Text style={[styles.filterText, filterUserId === null && styles.filterTextActive]}>
              ALL PARTY ({medicines.length})
            </Text>
          </Pressable>
          {members.map(member => {
            const active = filterUserId === member.user_id;
            const count = medicines.filter(m => m.owner_user_id === member.user_id).length;
            return (
              <Pressable
                key={member.user_id}
                onPress={() => setFilterUserId(member.user_id)}
                style={[styles.filterPill, active && styles.filterPillActive]}
              >
                <PixelAvatar avatarId={member.profile.avatar} size={18} showShadow={false} />
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {member.user_id === userId ? 'YOU' : member.profile.display_name.toUpperCase()} ({count})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Summary strip */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryBox}>
            <Text style={[styles.summaryNum, { color: colors.taken }]}>{stats.taken}</Text>
            <Text style={styles.summaryLabel}>TAKEN</Text>
          </View>
          <View style={styles.summaryBox}>
            <Text style={[styles.summaryNum, { color: colors.overdue }]}>{stats.overdue}</Text>
            <Text style={styles.summaryLabel}>OVERDUE</Text>
          </View>
          <View style={styles.summaryBox}>
            <Text style={[styles.summaryNum, { color: colors.pending }]}>{stats.pending}</Text>
            <Text style={styles.summaryLabel}>REMAINING</Text>
          </View>
        </View>

        {/* Checklist */}
        {filteredMeds.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>📜</Text>
            <Text style={styles.emptyTitle}>No quests in this view</Text>
            <Text style={styles.emptyText}>
              Add a scheduled medicine or vitamin to track daily adherence (+10 XP per dose).
            </Text>
            <PixelButton
              title="➕  ADD A QUEST"
              onPress={onOpenAddMedicine}
              style={{ marginTop: 6 }}
            />
          </View>
        ) : (
          <View style={styles.list}>
            {filteredMeds.map(med => {
              const owner = members.find(m => m.user_id === med.owner_user_id);
              const todayLog = logs.find(
                l => l.medicine_id === med.id && l.scheduled_date === todayStr
              );
              const isDone = !!todayLog?.completed_at;
              const completer = todayLog?.completed_by
                ? members.find(m => m.user_id === todayLog.completed_by)?.profile.display_name
                : null;

              return (
                <MedicineCard
                  key={med.id}
                  name={med.name}
                  ownerName={owner?.profile.display_name ?? 'Family member'}
                  scheduledTime={med.scheduled_time}
                  isDone={isDone}
                  isOwn={med.owner_user_id === userId}
                  completedByName={completer}
                  onToggle={() => onToggleDose(med.id)}
                  onEdit={
                    med.owner_user_id === userId
                      ? () => onOpenEditMedicine(med)
                      : undefined
                  }
                />
              );
            })}
          </View>
        )}

        <Text style={styles.tip}>
          💡 Tap your own quests to check them off or ✏️ to edit. Other party members' quests (🔒) are view-only.
        </Text>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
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
  subtitle: {
    color: colors.textMuted,
    fontSize: fontSizes.xs,
    marginTop: 2,
  },
  headerBtn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  filterRow: {
    gap: 8,
    paddingVertical: 2,
  },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 4,
    paddingVertical: 7,
    paddingHorizontal: 10,
  },
  filterPillActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryBg,
  },
  filterText: {
    color: colors.textSecondary,
    fontSize: fontSizes.xs,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  filterTextActive: {
    color: colors.primaryLight,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 8,
  },
  summaryBox: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 4,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 2,
  },
  summaryNum: {
    fontSize: fontSizes.xl,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  summaryLabel: {
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  list: {
    gap: 10,
  },
  emptyCard: {
    backgroundColor: colors.card,
    borderWidth: 3,
    borderColor: colors.border,
    borderRadius: 4,
    borderStyle: 'dashed',
    padding: 24,
    alignItems: 'center',
    gap: 8,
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
    lineHeight: 18,
  },
  tip: {
    color: colors.textMuted,
    fontSize: fontSizes.xs,
    textAlign: 'center',
    lineHeight: 17,
    marginTop: 4,
  },
});

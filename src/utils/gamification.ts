import type { DoseLog, Medicine } from '../types';
import { getLastNDays, getToday } from './date';

export const XP_PER_DOSE = 10;
export const XP_PERFECT_DAY_BONUS = 25;
export const XP_PER_LEVEL = 100;

export interface DaySummary {
  date: string;
  done: number;
  total: number;
  percent: number;
}

export interface MemberStats {
  xp: number;
  level: number;
  levelTitle: string;
  xpInLevel: number;
  xpForNextLevel: number;
  streakCurrent: number;
  streakBest: number;
  streakLastDate: string | null;
  totalTaken: number;
  perfectDays: number;
  last7Days: DaySummary[];
}

export interface Achievement {
  id: string;
  icon: string;
  title: string;
  description: string;
  unlocked: boolean;
  progressText: string;
}

const LEVEL_TITLES = [
  'Novice Squire',
  'Potion Apprentice',
  'Herb Seeker',
  'Ward Keeper',
  'Guild Healer',
  'Grand Paladin',
];

export function getLevelTitle(level: number): string {
  const idx = Math.min(Math.max(1, level) - 1, LEVEL_TITLES.length - 1);
  return LEVEL_TITLES[idx];
}

/**
 * Derive RPG progression (XP, levels, streaks, 7-day history)
 * from a member's active medicines and 30-day dose logs.
 */
export function computeMemberStats(
  userId: string,
  medicines: Medicine[],
  logs: DoseLog[]
): MemberStats {
  const ownMeds = medicines.filter(m => m.owner_user_id === userId);
  const ownMedIds = new Set(ownMeds.map(m => m.id));

  const takenLogs = logs.filter(l => ownMedIds.has(l.medicine_id) && !!l.completed_at);
  const totalTaken = takenLogs.length;

  // Group taken logs by date
  const takenByDate = new Map<string, Set<string>>();
  for (const log of takenLogs) {
    let set = takenByDate.get(log.scheduled_date);
    if (!set) {
      set = new Set<string>();
      takenByDate.set(log.scheduled_date, set);
    }
    set.add(log.medicine_id);
  }

  const days30 = getLastNDays(30);
  const todayStr = getToday();

  let perfectDays = 0;
  let runningStreak = 0;
  let bestStreak = 0;
  let streakLastDate: string | null = null;
  const dayCompletion = new Map<string, DaySummary>();

  for (const dateStr of days30) {
    // Only count medicines that existed on or before dateStr (fallback to all ownMeds)
    const activeOnDate = ownMeds.filter(m => {
      const createdDate = m.created_at ? m.created_at.slice(0, 10) : todayStr;
      return createdDate <= dateStr;
    });
    const total = activeOnDate.length;
    const takenSet = takenByDate.get(dateStr);
    const done = activeOnDate.filter(m => takenSet?.has(m.id)).length;
    const percent = total > 0 ? Math.round((done / total) * 100) : 0;

    dayCompletion.set(dateStr, { date: dateStr, done, total, percent });

    if (total > 0 && done === total) {
      perfectDays++;
      runningStreak++;
      streakLastDate = dateStr;
      if (runningStreak > bestStreak) {
        bestStreak = runningStreak;
      }
    } else if (total > 0 && dateStr !== todayStr) {
      // Today still has time left, so don't break streak until day ends
      runningStreak = 0;
    }
  }

  // Current streak: consecutive perfect days ending today or yesterday
  const todaySummary = dayCompletion.get(todayStr);
  let streakCurrent = 0;
  if (ownMeds.length > 0) {
    const startIdx =
      todaySummary && todaySummary.total > 0 && todaySummary.done === todaySummary.total
        ? days30.length - 1
        : days30.length - 2;

    for (let i = startIdx; i >= 0; i--) {
      const summary = dayCompletion.get(days30[i]);
      if (!summary || summary.total === 0) break;
      if (summary.done === summary.total) {
        streakCurrent++;
      } else {
        break;
      }
    }
  }

  const xp = totalTaken * XP_PER_DOSE + perfectDays * XP_PERFECT_DAY_BONUS;
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const xpInLevel = xp % XP_PER_LEVEL;

  const last7Days = getLastNDays(7).map(
    d => dayCompletion.get(d) ?? { date: d, done: 0, total: 0, percent: 0 }
  );

  return {
    xp,
    level,
    levelTitle: getLevelTitle(level),
    xpInLevel,
    xpForNextLevel: XP_PER_LEVEL,
    streakCurrent,
    streakBest: Math.max(bestStreak, streakCurrent),
    streakLastDate,
    totalTaken,
    perfectDays,
    last7Days,
  };
}

export function computeAchievements(
  stats: MemberStats,
  familySize: number,
  partyCompleteToday: boolean
): Achievement[] {
  return [
    {
      id: 'first-dose',
      icon: '🧪',
      title: 'First Potion',
      description: 'Complete your first daily medicine quest.',
      unlocked: stats.totalTaken >= 1,
      progressText: `${Math.min(stats.totalTaken, 1)}/1`,
    },
    {
      id: 'party-up',
      icon: '🛡️',
      title: 'Party Up!',
      description: 'Have at least 2 heroes in your family party.',
      unlocked: familySize >= 2,
      progressText: `${Math.min(familySize, 2)}/2`,
    },
    {
      id: 'streak-3',
      icon: '🔥',
      title: '3-Day Flame',
      description: 'Complete 100% of your quests for 3 days in a row.',
      unlocked: stats.streakBest >= 3,
      progressText: `${Math.min(stats.streakBest, 3)}/3`,
    },
    {
      id: 'streak-7',
      icon: '⚡',
      title: 'Week Warrior',
      description: 'Reach a 7-day perfect quest streak.',
      unlocked: stats.streakBest >= 7,
      progressText: `${Math.min(stats.streakBest, 7)}/7`,
    },
    {
      id: 'xp-100',
      icon: '👑',
      title: 'Level 2 Hero',
      description: 'Earn 100 XP from completed doses and perfect days.',
      unlocked: stats.xp >= 100,
      progressText: `${Math.min(stats.xp, 100)}/100 XP`,
    },
    {
      id: 'guardian-25',
      icon: '🏆',
      title: 'Guild Guardian',
      description: 'Log 25 doses in the last 30 days.',
      unlocked: stats.totalTaken >= 25,
      progressText: `${Math.min(stats.totalTaken, 25)}/25`,
    },
    {
      id: 'party-clear',
      icon: '🌟',
      title: 'Full Party Clear',
      description: 'Everyone in the family finishes all quests today.',
      unlocked: partyCompleteToday,
      progressText: partyCompleteToday ? 'DONE' : '0/1',
    },
  ];
}

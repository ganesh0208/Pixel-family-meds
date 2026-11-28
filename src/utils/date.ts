import type { DoseStatus } from '../types';

/** Today as YYYY-MM-DD in local time. */
export function getToday(): string {
  return getDateOffset(0);
}

/** Local YYYY-MM-DD offset by `daysAgo` days (0 = today, 1 = yesterday). */
export function getDateOffset(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Returns an array of `count` YYYY-MM-DD strings ordered oldest -> today. */
export function getLastNDays(count: number): string[] {
  const days: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    days.push(getDateOffset(i));
  }
  return days;
}

/** Human-readable date: "Fri, Oct 24" */
export function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

/** Short weekday label: "Mon" */
export function formatWeekdayShort(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2);
}

/** Convert "14:30:00" or "14:30" → "2:30 PM" */
export function formatTime(timeStr: string): string {
  const parts = timeStr.split(':').map(Number);
  const h = Number.isFinite(parts[0]) ? parts[0] : 0;
  const m = Number.isFinite(parts[1]) ? parts[1] : 0;
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

/** Normalize "HH:MM:SS" or "HH:MM" to "HH:MM". */
export function toShortTime(timeStr: string): string {
  const parts = timeStr.split(':');
  const h = (parts[0] ?? '08').padStart(2, '0');
  const m = (parts[1] ?? '00').padStart(2, '0');
  return `${h}:${m}`;
}

/** True if the scheduled HH:MM time has already passed today. */
export function isTimeOverdue(scheduledTime: string): boolean {
  const now = new Date();
  const [h, m] = scheduledTime.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return false;
  return now.getHours() > h || (now.getHours() === h && now.getMinutes() > m);
}

/** Derive dose status for a scheduled time today. */
export function getDoseStatus(scheduledTime: string, isDone: boolean): DoseStatus {
  if (isDone) return 'taken';
  if (isTimeOverdue(scheduledTime)) return 'overdue';

  const now = new Date();
  const [h, m] = scheduledTime.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 'pending';

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const scheduledMinutes = h * 60 + m;
  return scheduledMinutes - nowMinutes <= 60 ? 'pending' : 'upcoming';
}

/** Current local time as HH:MM. */
export function getCurrentTime(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

/** Long date for dashboard header: "Friday, October 24" */
export function formatDateLong(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
}

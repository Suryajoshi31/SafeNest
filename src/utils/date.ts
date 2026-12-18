import { HistoryEntry } from '@/types/safenest';

export function getDayKey(timestamp: number): string {
  const d = new Date(timestamp);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatTime(timestamp: number): string {
  const d = new Date(timestamp);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatRelativeTime(timestamp: number, now = Date.now()): string {
  const diffSec = Math.max(0, Math.floor((now - timestamp) / 1000));
  if (diffSec < 45) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return 'Yesterday';
  return `${diffDay}d ago`;
}

export function formatHeaderDate(date = new Date()): string {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDayHeading(dayKey: string): string {
  const todayKey = getDayKey(Date.now());
  const yesterdayKey = getDayKey(Date.now() - 86400000);
  if (dayKey === todayKey) return 'Today';
  if (dayKey === yesterdayKey) return 'Yesterday';

  const [y, m, d] = dayKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export interface DaySummary {
  dayKey: string;
  shortWeekday: string;
  dayNum: string;
  count: number;
  isToday: boolean;
}

export function getLast7DaysSummary(history: HistoryEntry[]): DaySummary[] {
  const counts = new Map<string, number>();
  for (const entry of history) {
    const key = getDayKey(entry.timestamp);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const today = new Date();
  const result: DaySummary[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    const key = getDayKey(d.getTime());
    result.push({
      dayKey: key,
      shortWeekday: d.toLocaleDateString(undefined, { weekday: 'narrow' }),
      dayNum: String(d.getDate()),
      count: counts.get(key) ?? 0,
      isToday: i === 0,
    });
  }
  return result;
}

export function computeSafeStreak(history: HistoryEntry[]): number {
  const activeDays = new Set(history.map((h) => getDayKey(h.timestamp)));
  if (activeDays.size === 0) return 0;

  let streak = 0;
  const today = new Date();
  // Count consecutive days ending today (or yesterday if nothing logged yet today)
  let offset = activeDays.has(getDayKey(today.getTime())) ? 0 : 1;
  while (true) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    if (activeDays.has(getDayKey(d.getTime()))) {
      streak++;
      offset++;
    } else {
      break;
    }
  }
  return streak;
}

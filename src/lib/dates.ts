import {
  addDays,
  differenceInCalendarDays,
  endOfWeek,
  format,
  isValid,
  parse,
  parseISO,
  startOfDay,
  startOfWeek,
  subDays,
  subWeeks,
} from 'date-fns';
import type { DayIndex } from '../types';

export function toLocalDateKey(input: Date | string): string {
  const date = typeof input === 'string' ? parseISO(input) : input;
  if (!isValid(date)) {
    return format(new Date(), 'yyyy-MM-dd');
  }
  return format(date, 'yyyy-MM-dd');
}

export function todayKey(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function parseLocalDateKey(dateKey: string): Date {
  const parsed = parse(dateKey, 'yyyy-MM-dd', new Date());
  return isValid(parsed) ? parsed : startOfDay(new Date());
}

export function getRelativeDateKey(offsetDays: number, from = new Date()): string {
  return format(addDays(startOfDay(from), offsetDays), 'yyyy-MM-dd');
}

export function getDaysDifference(targetKey: string, baseKey = todayKey()): number {
  return differenceInCalendarDays(
    parseLocalDateKey(targetKey),
    parseLocalDateKey(baseKey),
  );
}

export function getLocalWeekBounds(
  weekStartsOn: 0 | 1,
  reference = new Date(),
): { start: Date; end: Date; startKey: string; endKey: string } {
  const start = startOfWeek(reference, { weekStartsOn });
  const end = endOfWeek(reference, { weekStartsOn });
  return {
    start,
    end,
    startKey: format(start, 'yyyy-MM-dd'),
    endKey: format(end, 'yyyy-MM-dd'),
  };
}

export function getLastNDateKeys(count: number, end = new Date()): string[] {
  const safeCount = Math.max(1, count);
  const base = startOfDay(end);
  const keys: string[] = [];
  for (let i = safeCount - 1; i >= 0; i -= 1) {
    keys.push(format(subDays(base, i), 'yyyy-MM-dd'));
  }
  return keys;
}

export function getLastNWeeksStarts(
  weeks: number,
  weekStartsOn: 0 | 1,
  end = new Date(),
): Date[] {
  const currentStart = startOfWeek(end, { weekStartsOn });
  const result: Date[] = [];
  for (let i = weeks - 1; i >= 0; i -= 1) {
    result.push(subWeeks(currentStart, i));
  }
  return result;
}

export function formatShortDate(dateKey: string): string {
  const d = parseLocalDateKey(dateKey);
  return format(d, 'MMM d');
}

export function formatDayMonth(date: Date): string {
  return format(date, 'MMM d');
}

export function formatMinutes(totalMin: number): string {
  const safe = Math.max(0, Math.round(Number.isFinite(totalMin) ? totalMin : 0));
  if (safe < 60) return `${safe}m`;
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function formatHoursDecimal(totalMin: number): string {
  const safe = Math.max(0, Number.isFinite(totalMin) ? totalMin : 0);
  return `${(safe / 60).toFixed(1)}h`;
}

export function formatTimerMs(ms: number): string {
  const safeSec = Math.max(0, Math.floor((Number.isFinite(ms) ? ms : 0) / 1000));
  const hrs = Math.floor(safeSec / 3600);
  const mins = Math.floor((safeSec % 3600) / 60);
  const secs = safeSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) return `${hrs}:${pad(mins)}:${pad(secs)}`;
  return `${pad(mins)}:${pad(secs)}`;
}

export function minutesToHHMM(min: number): string {
  const clamped = Math.max(0, Math.min(1440, Math.round(min)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function hhmmToMinutes(hhmm: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (Number.isNaN(h) || Number.isNaN(m) || h < 0 || h > 24 || m < 0 || m > 59) {
    return null;
  }
  const total = h * 60 + m;
  return total <= 1440 ? total : null;
}

/**
 * Returns 0 = Monday .. 6 = Sunday for a given local Date
 */
export function getDayIndexMon0(date = new Date()): DayIndex {
  const jsDay = date.getDay(); // 0 = Sun, 1 = Mon .. 6 = Sat
  return ((jsDay + 6) % 7) as DayIndex;
}

export const DAY_NAMES_MON0 = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
export const DAY_FULL_NAMES_MON0 = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

export function getOrderedDayIndices(weekStartsOn: 0 | 1): DayIndex[] {
  return weekStartsOn === 0 ? [6, 0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5, 6];
}

export function getGreeting(now = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

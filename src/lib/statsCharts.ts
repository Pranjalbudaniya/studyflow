import { format, isValid, parseISO, startOfDay, subDays } from 'date-fns';
import { harmonizeSubjectColor } from '../theme/m3';
import type { StudySession, Subject } from '../types';
import {
  getLastNDateKeys,
  getLastNWeeksStarts,
  getLocalWeekBounds,
  parseLocalDateKey,
  toLocalDateKey,
} from './dates';

export interface SubjectTotal {
  subjectId: string;
  name: string;
  color: string;
  minutes: number;
  hours: number;
}

export function getMinutesBySubject(
  sessions: StudySession[],
  subjects: Subject[],
  daysLimit: number | null,
  primaryHex: string,
): SubjectTotal[] {
  const cutoffKey =
    daysLimit !== null ? format(subDays(startOfDay(new Date()), daysLimit - 1), 'yyyy-MM-dd') : null;
  const subMap = new Map(subjects.map((s) => [s.id, s]));
  const totals = new Map<string, number>();

  for (const s of sessions) {
    const dayKey = toLocalDateKey(s.start);
    if (cutoffKey && dayKey < cutoffKey) continue;
    const key = subMap.has(s.subjectId) ? s.subjectId : '__deleted__';
    totals.set(key, (totals.get(key) ?? 0) + Math.max(0, s.durationMin));
  }

  const rows: SubjectTotal[] = [];
  for (const [id, minutes] of totals.entries()) {
    if (minutes <= 0) continue;
    const sub = subMap.get(id);
    rows.push({
      subjectId: id,
      name: sub ? sub.name : 'Deleted subject',
      color: sub ? harmonizeSubjectColor(sub.color, primaryHex) : '#787579',
      minutes,
      hours: Number((minutes / 60).toFixed(2)),
    });
  }

  rows.sort((a, b) => b.minutes - a.minutes);
  if (rows.length <= 9) return rows;

  const head = rows.slice(0, 8);
  const tailMinutes = rows.slice(8).reduce((acc, r) => acc + r.minutes, 0);
  return [
    ...head,
    {
      subjectId: '__other__',
      name: 'Other',
      color: '#938F99',
      minutes: tailMinutes,
      hours: Number((tailMinutes / 60).toFixed(2)),
    },
  ];
}

export interface DailyStackedRow {
  dateKey: string;
  label: string;
  totalMin: number;
  totalHours: number;
  [subjectKey: string]: string | number;
}

export function getStackedDailyHours(
  sessions: StudySession[],
  subjects: Subject[],
  days: number,
): DailyStackedRow[] {
  const keys = getLastNDateKeys(days);
  const keySet = new Set(keys);
  const validSubIds = new Set(subjects.map((s) => s.id));
  const buckets = new Map<string, Record<string, number>>(keys.map((k) => [k, {}]));

  for (const s of sessions) {
    const dk = toLocalDateKey(s.start);
    if (!keySet.has(dk)) continue;
    const bucket = buckets.get(dk);
    if (!bucket) continue;
    const sid = validSubIds.has(s.subjectId) ? s.subjectId : '__deleted__';
    bucket[sid] = (bucket[sid] ?? 0) + Math.max(0, s.durationMin);
  }

  return keys.map((k) => {
    const bucket = buckets.get(k) ?? {};
    let totalMin = 0;
    const row: DailyStackedRow = {
      dateKey: k,
      label: format(parseLocalDateKey(k), days <= 10 ? 'EEE' : 'MMM d'),
      totalMin: 0,
      totalHours: 0,
    };
    for (const [sid, mins] of Object.entries(bucket)) {
      totalMin += mins;
      row[sid] = Number((mins / 60).toFixed(2));
    }
    row.totalMin = totalMin;
    row.totalHours = Number((totalMin / 60).toFixed(2));
    return row;
  });
}

export interface WeeklyTrendRow {
  weekKey: string;
  label: string;
  minutes: number;
  hours: number;
}

export function getWeeklyTrend(
  sessions: StudySession[],
  weeks: number,
  weekStartsOn: 0 | 1,
): WeeklyTrendRow[] {
  const starts = getLastNWeeksStarts(weeks, weekStartsOn);
  const startKeys = starts.map((d) => format(d, 'yyyy-MM-dd'));
  const weekTotals = new Map<string, number>(startKeys.map((k) => [k, 0]));

  for (const s of sessions) {
    const d = parseISO(s.start);
    if (!isValid(d)) continue;
    const bounds = getLocalWeekBounds(weekStartsOn, d);
    if (weekTotals.has(bounds.startKey)) {
      weekTotals.set(
        bounds.startKey,
        (weekTotals.get(bounds.startKey) ?? 0) + Math.max(0, s.durationMin),
      );
    }
  }

  return starts.map((d, idx) => {
    const key = startKeys[idx];
    const minutes = weekTotals.get(key) ?? 0;
    return {
      weekKey: key,
      label: format(d, 'MMM d'),
      minutes,
      hours: Number((minutes / 60).toFixed(1)),
    };
  });
}

export interface FocusTrendRow {
  dateKey: string;
  label: string;
  avgRating: number;
  count: number;
}

export function getFocusTrend(
  sessions: StudySession[],
  daysLimit: number | null,
): FocusTrendRow[] {
  const cutoff =
    daysLimit !== null ? format(subDays(startOfDay(new Date()), daysLimit - 1), 'yyyy-MM-dd') : null;
  const map = new Map<string, { sum: number; count: number }>();

  for (const s of sessions) {
    if (!s.focusRating) continue;
    const dk = toLocalDateKey(s.start);
    if (cutoff && dk < cutoff) continue;
    const cur = map.get(dk) ?? { sum: 0, count: 0 };
    cur.sum += s.focusRating;
    cur.count += 1;
    map.set(dk, cur);
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dk, val]) => ({
      dateKey: dk,
      label: format(parseLocalDateKey(dk), 'MMM d'),
      avgRating: Number((val.sum / val.count).toFixed(2)),
      count: val.count,
    }));
}

export function getGoalsVsActual4Weeks(
  subjects: Subject[],
  sessions: StudySession[],
) {
  const cutoffKey = format(subDays(startOfDay(new Date()), 27), 'yyyy-MM-dd');
  const studiedBySub = new Map<string, number>();
  for (const s of sessions) {
    const dk = toLocalDateKey(s.start);
    if (dk < cutoffKey) continue;
    studiedBySub.set(s.subjectId, (studiedBySub.get(s.subjectId) ?? 0) + s.durationMin);
  }
  return subjects.slice(0, 8).map((sub) => ({
    name: sub.name.length > 14 ? `${sub.name.slice(0, 13)}…` : sub.name,
    goalHours: Number(((sub.weeklyGoalMin * 4) / 60).toFixed(1)),
    actualHours: Number(((studiedBySub.get(sub.id) ?? 0) / 60).toFixed(1)),
  }));
}

export function getSubjectMonthHours(
  subjects: Subject[],
  sessions: StudySession[],
) {
  const now = new Date();
  const monthPrefix = format(now, 'yyyy-MM');
  const studied = new Map<string, number>();
  const daysThisMonth = new Set<string>();

  for (const s of sessions) {
    const dk = toLocalDateKey(s.start);
    if (!dk.startsWith(monthPrefix)) continue;
    daysThisMonth.add(dk);
    studied.set(s.subjectId, (studied.get(s.subjectId) ?? 0) + s.durationMin);
  }

  return {
    daysStudiedThisMonth: daysThisMonth.size,
    daysElapsedInMonth: now.getDate(),
    rows: subjects.slice(0, 8).map((sub) => ({
      subject: sub.name.length > 14 ? `${sub.name.slice(0, 13)}…` : sub.name,
      hours: Number(((studied.get(sub.id) ?? 0) / 60).toFixed(1)),
    })),
  };
}

export function getTwoHourBuckets(sessions: StudySession[]) {
  const hourly = Array.from({ length: 24 }, () => 0);
  for (const s of sessions) {
    const d = parseISO(s.start);
    if (!isValid(d)) continue;
    hourly[d.getHours()] += Math.max(0, s.durationMin);
  }
  const buckets = [];
  for (let h = 0; h < 24; h += 2) {
    buckets.push({
      label: `${String(h).padStart(2, '0')}h`,
      hours: Number(((hourly[h] + hourly[h + 1]) / 60).toFixed(1)),
    });
  }
  return buckets;
}

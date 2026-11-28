import { format, isValid, parseISO, startOfDay, subDays } from 'date-fns';
import type { Exam, StudySession, Subject, Task, TimetableBlock } from '../types';
import {
  DAY_FULL_NAMES_MON0,
  getDayIndexMon0,
  getDaysDifference,
  getLocalWeekBounds,
  todayKey,
  toLocalDateKey,
} from './dates';
import { getWeeklyTrend } from './statsCharts';

export * from './statsCharts';

export function safePercent(numerator: number, denominator: number): number {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator <= 0) {
    return 0;
  }
  return Math.max(0, Math.round((numerator / denominator) * 100));
}

export function getMinutesMapByDay(sessions: StudySession[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const s of sessions) {
    const key = toLocalDateKey(s.start);
    const min = Number.isFinite(s.durationMin) ? Math.max(0, s.durationMin) : 0;
    map.set(key, (map.get(key) ?? 0) + min);
  }
  return map;
}

export interface StreakStats {
  currentStreak: number;
  longestStreak: number;
  studiedDaysCount: number;
  todayMinutes: number;
}

export function getStreakStats(sessions: StudySession[]): StreakStats {
  const byDay = getMinutesMapByDay(sessions);
  const today = todayKey();
  const todayMinutes = byDay.get(today) ?? 0;

  const qualifyingDays = Array.from(byDay.entries())
    .filter(([, mins]) => mins >= 10)
    .map(([key]) => key)
    .sort();
  const qualifyingSet = new Set(qualifyingDays);

  let currentStreak = 0;
  let cursor = startOfDay(new Date());
  if (!qualifyingSet.has(format(cursor, 'yyyy-MM-dd'))) {
    cursor = subDays(cursor, 1);
  }
  while (qualifyingSet.has(format(cursor, 'yyyy-MM-dd'))) {
    currentStreak += 1;
    cursor = subDays(cursor, 1);
  }

  let longestStreak = 0;
  let run = 0;
  let prevKey: string | null = null;
  for (const key of qualifyingDays) {
    run = prevKey && getDaysDifference(key, prevKey) === 1 ? run + 1 : 1;
    if (run > longestStreak) longestStreak = run;
    prevKey = key;
  }

  return {
    currentStreak,
    longestStreak,
    studiedDaysCount: byDay.size,
    todayMinutes,
  };
}

export interface StudyOverviewStats {
  totalMin: number;
  dailyAvgMin: number;
  bestDayKey: string | null;
  bestDayMin: number;
  longestSessionMin: number;
}

export function getStudyOverviewStats(sessions: StudySession[]): StudyOverviewStats {
  if (sessions.length === 0) {
    return { totalMin: 0, dailyAvgMin: 0, bestDayKey: null, bestDayMin: 0, longestSessionMin: 0 };
  }
  let totalMin = 0;
  let longestSessionMin = 0;
  const byDay = new Map<string, number>();

  for (const s of sessions) {
    const m = Math.max(0, s.durationMin);
    totalMin += m;
    if (m > longestSessionMin) longestSessionMin = m;
    const dk = toLocalDateKey(s.start);
    byDay.set(dk, (byDay.get(dk) ?? 0) + m);
  }

  let bestDayKey: string | null = null;
  let bestDayMin = 0;
  for (const [dk, m] of byDay.entries()) {
    if (m > bestDayMin) {
      bestDayMin = m;
      bestDayKey = dk;
    }
  }

  return {
    totalMin,
    dailyAvgMin: Math.round(totalMin / Math.max(1, byDay.size)),
    bestDayKey,
    bestDayMin,
    longestSessionMin,
  };
}

export interface SubjectWeeklyGoalProgress {
  subject: Subject;
  studiedMin: number;
  goalMin: number;
  pct: number;
}

export function getSubjectWeeklyProgress(
  subjects: Subject[],
  sessions: StudySession[],
  weekStartsOn: 0 | 1,
): SubjectWeeklyGoalProgress[] {
  const { startKey, endKey } = getLocalWeekBounds(weekStartsOn);
  const studiedMap = new Map<string, number>();
  for (const s of sessions) {
    const dk = toLocalDateKey(s.start);
    if (dk >= startKey && dk <= endKey) {
      studiedMap.set(s.subjectId, (studiedMap.get(s.subjectId) ?? 0) + s.durationMin);
    }
  }
  return subjects.map((subject) => {
    const studiedMin = studiedMap.get(subject.id) ?? 0;
    const goalMin = Math.max(0, subject.weeklyGoalMin);
    return { subject, studiedMin, goalMin, pct: safePercent(studiedMin, goalMin) };
  });
}

export interface TaskStats {
  total: number;
  todo: number;
  doing: number;
  done: number;
  overdue: number;
  dueToday: number;
  completionRate: number;
  doneThisWeek: number;
  openCount: number;
}

export function getTaskStats(tasks: Task[], weekStartsOn: 0 | 1): TaskStats {
  const today = todayKey();
  const { startKey, endKey } = getLocalWeekBounds(weekStartsOn);
  let todo = 0;
  let doing = 0;
  let done = 0;
  let overdue = 0;
  let dueToday = 0;
  let doneThisWeek = 0;

  for (const t of tasks) {
    if (t.status === 'todo') todo += 1;
    else if (t.status === 'doing') doing += 1;
    else done += 1;

    if (t.status !== 'done' && t.due) {
      if (t.due < today) overdue += 1;
      else if (t.due === today) dueToday += 1;
    }

    if (t.status === 'done' && t.completedAt) {
      const ck = toLocalDateKey(t.completedAt);
      if (ck >= startKey && ck <= endKey) doneThisWeek += 1;
    }
  }

  return {
    total: tasks.length,
    todo,
    doing,
    done,
    overdue,
    dueToday,
    completionRate: safePercent(done, tasks.length),
    doneThisWeek,
    openCount: todo + doing,
  };
}

export function getSyllabusStats(subjects: Subject[]) {
  let totalTopics = 0;
  let doneTopics = 0;
  const perSubject = subjects.map((sub) => {
    const total = sub.topics.length;
    const done = sub.topics.filter((t) => t.done).length;
    totalTopics += total;
    doneTopics += done;
    return { subject: sub, total, done, pct: safePercent(done, total) };
  });
  return { totalTopics, doneTopics, pct: safePercent(doneTopics, totalTopics), perSubject };
}

export function getNextExamCountdown(
  exams: Exam[],
): { exam: Exam; daysLeft: number } | null {
  const today = todayKey();
  const upcoming = exams
    .map((exam) => ({ exam, daysLeft: getDaysDifference(exam.date, today) }))
    .filter((item) => item.daysLeft >= 0)
    .sort((a, b) => a.daysLeft - b.daysLeft);
  return upcoming[0] ?? null;
}

export function getTodayTimetableBlocks(blocks: TimetableBlock[]): TimetableBlock[] {
  const todayDay = getDayIndexMon0(new Date());
  return blocks.filter((b) => b.day === todayDay).sort((a, b) => a.startMin - b.startMin);
}

export function getInsights(
  subjects: Subject[],
  sessions: StudySession[],
  tasks: Task[],
  weekStartsOn: 0 | 1,
): string[] {
  const insights: string[] = [];
  const weekly = getWeeklyTrend(sessions, 2, weekStartsOn);
  if (weekly.length === 2) {
    const prev = weekly[0].minutes;
    const curr = weekly[1].minutes;
    if (prev > 0 && curr > 0) {
      const diffPct = Math.round(((curr - prev) / prev) * 100);
      if (diffPct > 0) insights.push(`You studied ${diffPct}% more this week compared to last week.`);
      else if (diffPct < 0) insights.push(`You studied ${Math.abs(diffPct)}% less this week than last week — a short 25m sprint helps rebuild momentum.`);
      else insights.push('Your weekly study pace matches last week right down to the minute.');
    } else if (curr > 0) {
      insights.push(`You have logged ${(curr / 60).toFixed(1)}h so far this week.`);
    }
  }

  const weekdayTotals = [0, 0, 0, 0, 0, 0, 0];
  for (const s of sessions) {
    const d = parseISO(s.start);
    if (isValid(d)) weekdayTotals[getDayIndexMon0(d)] += s.durationMin;
  }
  let bestIdx = 0;
  for (let i = 1; i < 7; i += 1) {
    if (weekdayTotals[i] > weekdayTotals[bestIdx]) bestIdx = i;
  }
  if (weekdayTotals[bestIdx] > 0) {
    insights.push(`Your most productive day is ${DAY_FULL_NAMES_MON0[bestIdx]} (${(weekdayTotals[bestIdx] / 60).toFixed(1)}h total).`);
  }

  const lagging = getSubjectWeeklyProgress(subjects, sessions, weekStartsOn)
    .filter((g) => g.goalMin > 0)
    .sort((a, b) => b.goalMin - b.studiedMin - (a.goalMin - a.studiedMin))[0];
  if (lagging && lagging.goalMin > lagging.studiedMin) {
    const behindH = ((lagging.goalMin - lagging.studiedMin) / 60).toFixed(1);
    insights.push(`${lagging.subject.name} is ${behindH}h behind its weekly goal.`);
  } else {
    const tStats = getTaskStats(tasks, weekStartsOn);
    insights.push(
      tStats.overdue > 0
        ? `You have ${tStats.overdue} overdue task${tStats.overdue > 1 ? 's' : ''} ready for triage.`
        : 'All weekly subject goals and deadlines are currently on track.',
    );
  }

  return insights.slice(0, 3);
}

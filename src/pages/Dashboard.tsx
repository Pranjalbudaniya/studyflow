import { useMemo } from 'react';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { ChartCard } from '../components/charts/ChartCard';
import { StackedBar } from '../components/charts/StackedBar';
import {
  DueSoonCard,
  TodayTimetableCard,
  WeeklyGoalsCard,
} from '../components/dashboard/DashboardWidgets';
import { Button } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { ProgressRing } from '../components/ui/ProgressRing';
import { useSnackbar } from '../components/ui/Snackbar';
import { StatCard } from '../components/ui/StatCard';
import { WelcomeCard } from '../components/ui/WelcomeCard';
import { formatMinutes, getGreeting, todayKey } from '../lib/dates';
import {
  getNextExamCountdown,
  getStackedDailyHours,
  getStreakStats,
  getSubjectWeeklyProgress,
  getTaskStats,
  getTodayTimetableBlocks,
  safePercent,
} from '../lib/stats';
import { useStore } from '../store/useStore';
import { harmonizeSubjectColor } from '../theme/m3';
import { useTheme } from '../theme/ThemeProvider';
import type { Task } from '../types';

export default function Dashboard() {
  const initialized = useStore((s) => s.initialized);
  const subjects = useStore((s) => s.subjects);
  const sessions = useStore((s) => s.sessions);
  const tasks = useStore((s) => s.tasks);
  const blocks = useStore((s) => s.blocks);
  const exams = useStore((s) => s.exams);
  const settings = useStore((s) => s.settings);
  const updateTask = useStore((s) => s.updateTask);
  const navigate = useNavigate();
  const { colors } = useTheme();
  const { enqueueSnackbar } = useSnackbar();

  const isBlankFirstLaunch =
    !initialized && subjects.length === 0 && sessions.length === 0 && tasks.length === 0;

  const subMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);
  const today = todayKey();
  const nowDate = new Date();
  const nowMin = nowDate.getHours() * 60 + nowDate.getMinutes();

  const streak = useMemo(() => getStreakStats(sessions), [sessions]);
  const taskStats = useMemo(
    () => getTaskStats(tasks, settings.weekStartsOn),
    [tasks, settings.weekStartsOn],
  );
  const nextExam = useMemo(() => getNextExamCountdown(exams), [exams]);
  const todayBlocks = useMemo(() => getTodayTimetableBlocks(blocks), [blocks]);
  const weeklySubjectProgress = useMemo(
    () => getSubjectWeeklyProgress(subjects, sessions, settings.weekStartsOn),
    [subjects, sessions, settings.weekStartsOn],
  );

  const last7Data = useMemo(() => getStackedDailyHours(sessions, subjects, 7), [sessions, subjects]);
  const hasLast7 = last7Data.some((r) => r.totalMin > 0);
  const last7Series = useMemo(() => {
    const base = subjects.slice(0, 8).map((s) => ({
      key: s.id,
      label: s.name,
      color: harmonizeSubjectColor(s.color, colors.primary),
    }));
    if (sessions.some((s) => !subMap.has(s.subjectId))) {
      base.push({ key: '__deleted__', label: 'Deleted subject', color: '#787579' });
    }
    return base;
  }, [subjects, sessions, subMap, colors.primary]);

  const dueSoonTasks = useMemo(() => {
    const pRank = { high: 0, medium: 1, low: 2 };
    return tasks
      .filter((t) => t.status !== 'done')
      .sort((a, b) => {
        if (a.due && b.due) return a.due.localeCompare(b.due);
        if (a.due) return -1;
        if (b.due) return 1;
        return pRank[a.priority] - pRank[b.priority];
      })
      .slice(0, 5);
  }, [tasks]);

  const todayGoalPct = safePercent(streak.todayMinutes, settings.dailyGoalMin);

  const handleToggleTask = (task: Task) => {
    const prev = task.status;
    updateTask(task.id, { status: 'done' });
    enqueueSnackbar({
      message: `Completed "${task.title}"`,
      actionLabel: 'Undo',
      onAction: () => updateTask(task.id, { status: prev }),
    });
  };

  return (
    <div className="sf-stack">
      {isBlankFirstLaunch && <WelcomeCard />}

      <div className="m3-hero-banner">
        <div>
          <span
            className="t-label-medium"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 12px',
              borderRadius: 'var(--md-sys-shape-corner-full)',
              backgroundColor: 'color-mix(in srgb, var(--md-sys-color-surface) 72%, transparent)',
              color: 'var(--md-sys-color-on-surface)',
              marginBottom: 8,
            }}
          >
            <Icon name="event" size={14} />
            {format(nowDate, 'EEEE, MMMM d')}
          </span>
          <h2 className="t-display-small" style={{ margin: 0, fontWeight: 500 }}>
            {getGreeting(nowDate)}
          </h2>
          <p className="t-body-medium" style={{ margin: '4px 0 0', opacity: 0.88 }}>
            {sessions.length === 0
              ? 'Ready when you are — start a focus timer or add your first subject.'
              : `${formatMinutes(streak.todayMinutes)} studied today · ${streak.currentStreak}d active streak`}
          </p>
        </div>
        <Button icon="play_arrow" onClick={() => navigate('/study')}>
          Focus session
        </Button>
      </div>

      <div className="sf-grid-4">
        <StatCard
          label="Study today"
          value={sessions.length === 0 ? '—' : formatMinutes(streak.todayMinutes)}
          subtitle={`Goal: ${formatMinutes(settings.dailyGoalMin)}`}
          icon="timer"
          tone="primary"
          rightSlot={<ProgressRing valuePct={todayGoalPct} size={54} strokeWidth={5} />}
        />
        <StatCard
          label="Current streak"
          value={`${streak.currentStreak}d`}
          subtitle={`Best: ${streak.longestStreak}d`}
          icon="local_fire_department"
          tone="tertiary"
        />
        <StatCard
          label="Tasks done this week"
          value={taskStats.total === 0 ? '—' : `${taskStats.doneThisWeek}/${taskStats.total}`}
          subtitle={taskStats.overdue > 0 ? `${taskStats.overdue} overdue` : `${taskStats.openCount} open`}
          icon="checklist"
          tone="secondary"
        />
        <StatCard
          label="Next exam"
          value={nextExam ? (nextExam.daysLeft === 0 ? 'Today!' : `${nextExam.daysLeft}d`) : '—'}
          subtitle={nextExam ? nextExam.exam.title : 'No upcoming exams'}
          icon="event"
          tone="primary"
        />
      </div>

      <div className="sf-grid-2">
        <ChartCard
          title="Last 7 days study hours"
          subtitle="Stacked by subject"
          isEmpty={!hasLast7}
          emptyDescription="Log or time a study session to view your weekly rhythm."
          emptyAction={
            <Button size="sm" variant="tonal" icon="timer" onClick={() => navigate('/study')}>
              Open timer
            </Button>
          }
        >
          <StackedBar data={last7Data} xKey="label" series={last7Series} />
        </ChartCard>

        <TodayTimetableCard blocks={todayBlocks} subMap={subMap} nowMin={nowMin} />
      </div>

      <div className="sf-grid-2">
        <DueSoonCard tasks={dueSoonTasks} subMap={subMap} today={today} onComplete={handleToggleTask} />
        <WeeklyGoalsCard items={weeklySubjectProgress} />
      </div>

      <button
        type="button"
        className="m3-fab m3-interactive"
        onClick={() => navigate('/study')}
        aria-label="Start focus session"
      >
        <md-ripple />
        <Icon name="play_arrow" size={24} />
        <span>Start focus session</span>
      </button>
    </div>
  );
}

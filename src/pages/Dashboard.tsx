import { useMemo } from 'react';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { ChartCard } from '../components/charts/ChartCard';
import { StackedBar } from '../components/charts/StackedBar';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Icon } from '../components/ui/Icon';
import { ProgressRing } from '../components/ui/ProgressRing';
import { useSnackbar } from '../components/ui/Snackbar';
import { StatCard } from '../components/ui/StatCard';
import { SubjectChip } from '../components/ui/SubjectChip';
import { WelcomeCard } from '../components/ui/WelcomeCard';
import {
  formatHoursDecimal,
  formatMinutes,
  formatShortDate,
  getGreeting,
  minutesToHHMM,
  todayKey,
} from '../lib/dates';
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

  const last7Data = useMemo(
    () => getStackedDailyHours(sessions, subjects, 7),
    [sessions, subjects],
  );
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
    const open = tasks.filter((t) => t.status !== 'done');
    const pRank = { high: 0, medium: 1, low: 2 };
    return open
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

      <div className="sf-row" style={{ justifyContent: 'space-between' }}>
        <div>
          <h2 className="t-headline-medium">{getGreeting(nowDate)}</h2>
          <p className="t-body-medium" style={{ margin: '2px 0 0', color: 'var(--md-sys-color-on-surface-variant)' }}>
            {format(nowDate, 'EEEE, MMMM d')}
          </p>
        </div>
      </div>

      <div className="sf-grid-4">
        <StatCard
          label="Study today"
          value={sessions.length === 0 ? '—' : formatMinutes(streak.todayMinutes)}
          subtitle={`Goal: ${formatMinutes(settings.dailyGoalMin)}`}
          icon="timer"
          rightSlot={<ProgressRing valuePct={todayGoalPct} size={52} strokeWidth={5} />}
        />

        <StatCard
          label="Current streak"
          value={`${streak.currentStreak}d`}
          subtitle={`Best: ${streak.longestStreak}d`}
          icon="local_fire_department"
        />

        <StatCard
          label="Tasks done this week"
          value={taskStats.total === 0 ? '—' : `${taskStats.doneThisWeek}/${taskStats.total}`}
          subtitle={
            taskStats.overdue > 0
              ? `${taskStats.overdue} overdue`
              : `${taskStats.openCount} open`
          }
          icon="checklist"
        />

        <StatCard
          label="Next exam"
          value={
            nextExam
              ? nextExam.daysLeft === 0
                ? 'Today!'
                : `${nextExam.daysLeft}d`
              : '—'
          }
          subtitle={nextExam ? nextExam.exam.title : 'No upcoming exams'}
          icon="event"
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

        <Card>
          <div className="sf-stack" style={{ gap: 12 }}>
            <div className="sf-row" style={{ justifyContent: 'space-between' }}>
              <h3 className="t-title-medium">Today&apos;s timetable</h3>
              <Button size="sm" variant="text" onClick={() => navigate('/timetable')}>
                Full week
              </Button>
            </div>

            {todayBlocks.length === 0 ? (
              <EmptyState
                icon="calendar_view_week"
                title="Nothing scheduled today"
                description="Add classes or study blocks in your weekly timetable."
                action={
                  <Button size="sm" variant="tonal" onClick={() => navigate('/timetable')}>
                    Plan schedule
                  </Button>
                }
              />
            ) : (
              <div className="sf-stack" style={{ gap: 8 }}>
                {todayBlocks.map((blk) => {
                  const isCurrent = nowMin >= blk.startMin && nowMin < blk.endMin;
                  const sub = blk.subjectId ? subMap.get(blk.subjectId) : undefined;
                  const accent = sub
                    ? harmonizeSubjectColor(sub.color, colors.primary)
                    : colors.secondary;
                  return (
                    <div
                      key={blk.id}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 'var(--md-sys-shape-corner-medium)',
                        backgroundColor: isCurrent
                          ? 'var(--md-sys-color-primary-container)'
                          : 'var(--md-sys-color-surface)',
                        color: isCurrent
                          ? 'var(--md-sys-color-on-primary-container)'
                          : 'var(--md-sys-color-on-surface)',
                        border: isCurrent
                          ? '1px solid var(--md-sys-color-primary)'
                          : '1px solid var(--md-sys-color-outline-variant)',
                        borderLeft: `4px solid ${accent}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div className="t-title-small" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {blk.title}
                        </div>
                        <div className="t-body-small" style={{ opacity: 0.85 }}>
                          {minutesToHHMM(blk.startMin)}–{minutesToHHMM(blk.endMin)}
                          {blk.location ? ` · ${blk.location}` : ''}
                        </div>
                      </div>
                      {isCurrent && (
                        <span
                          className="t-label-small"
                          style={{
                            padding: '2px 8px',
                            borderRadius: 'var(--md-sys-shape-corner-full)',
                            backgroundColor: 'var(--md-sys-color-primary)',
                            color: 'var(--md-sys-color-on-primary)',
                            flexShrink: 0,
                          }}
                        >
                          Now
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>
      </div>

      <div className="sf-grid-2">
        <Card>
          <div className="sf-stack" style={{ gap: 12 }}>
            <div className="sf-row" style={{ justifyContent: 'space-between' }}>
              <h3 className="t-title-medium">Due soon</h3>
              <Button size="sm" variant="text" onClick={() => navigate('/tasks')}>
                All tasks
              </Button>
            </div>

            {dueSoonTasks.length === 0 ? (
              <EmptyState
                icon="checklist"
                title="No open tasks"
                description="Everything due is wrapped up or you haven’t added tasks yet."
                action={
                  <Button size="sm" variant="tonal" onClick={() => navigate('/tasks')}>
                    Add task
                  </Button>
                }
              />
            ) : (
              <div className="sf-stack" style={{ gap: 8 }}>
                {dueSoonTasks.map((task) => {
                  const isOverdue = Boolean(task.due && task.due < today);
                  const sub = task.subjectId ? subMap.get(task.subjectId) : undefined;
                  return (
                    <div
                      key={task.id}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 'var(--md-sys-shape-corner-medium)',
                        backgroundColor: isOverdue
                          ? 'color-mix(in srgb, var(--md-sys-color-error-container) 35%, var(--md-sys-color-surface))'
                          : 'var(--md-sys-color-surface)',
                        border: '1px solid var(--md-sys-color-outline-variant)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                      }}
                    >
                      <button
                        type="button"
                        className="sf-icon-btn"
                        style={{ width: 34, height: 34, flexShrink: 0 }}
                        onClick={() => handleToggleTask(task)}
                        aria-label={`Complete ${task.title}`}
                      >
                        <Icon name="radio_button_unchecked" size={20} />
                      </button>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          className="t-title-small"
                          style={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {task.title}
                        </div>
                        <div className="sf-row" style={{ gap: 6, marginTop: 2 }}>
                          {task.subjectId && <SubjectChip subject={sub} compact />}
                          <span className="t-label-small" style={{ textTransform: 'capitalize' }}>
                            {task.priority}
                          </span>
                          {task.due && (
                            <span
                              className="t-label-small"
                              style={{
                                color: isOverdue
                                  ? 'var(--md-sys-color-error)'
                                  : 'var(--md-sys-color-on-surface-variant)',
                              }}
                            >
                              {isOverdue ? 'Overdue · ' : ''}
                              {formatShortDate(task.due)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>

        <Card>
          <div className="sf-stack" style={{ gap: 12 }}>
            <div className="sf-row" style={{ justifyContent: 'space-between' }}>
              <h3 className="t-title-medium">Weekly subject goals</h3>
              <Button size="sm" variant="text" onClick={() => navigate('/subjects')}>
                Subjects
              </Button>
            </div>

            {weeklySubjectProgress.length === 0 ? (
              <EmptyState
                icon="book_2"
                title="No subjects configured"
                description="Add subjects with weekly hour targets to track your balance."
                action={
                  <Button size="sm" variant="tonal" onClick={() => navigate('/subjects')}>
                    Add subject
                  </Button>
                }
              />
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                  gap: 12,
                }}
              >
                {weeklySubjectProgress.map(({ subject, studiedMin, goalMin, pct }) => {
                  const color = harmonizeSubjectColor(subject.color, colors.primary);
                  return (
                    <div
                      key={subject.id}
                      style={{
                        padding: 12,
                        borderRadius: 'var(--md-sys-shape-corner-medium)',
                        backgroundColor: 'var(--md-sys-color-surface)',
                        border: '1px solid var(--md-sys-color-outline-variant)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        textAlign: 'center',
                        gap: 8,
                      }}
                    >
                      <ProgressRing valuePct={pct} size={58} strokeWidth={5} color={color} />
                      <div style={{ width: '100%', minWidth: 0 }}>
                        <div
                          className="t-label-large"
                          style={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                          title={subject.name}
                        >
                          {subject.name}
                        </div>
                        <div className="t-body-small" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                          {formatHoursDecimal(studiedMin)} / {formatHoursDecimal(goalMin)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>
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

import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChartCard } from '../components/charts/ChartCard';
import { GroupedBar } from '../components/charts/GroupedBar';
import { RadarCmp } from '../components/charts/RadarCmp';
import { StackedBar } from '../components/charts/StackedBar';
import { ProgressCoachCard } from '../components/progress/ProgressCoachCard';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Heatmap } from '../components/ui/Heatmap';
import { Icon } from '../components/ui/Icon';
import { StatCard } from '../components/ui/StatCard';
import { formatHoursDecimal } from '../lib/dates';
import {
  getGoalsVsActual4Weeks,
  getInsights,
  getMinutesMapByDay,
  getStreakStats,
  getStudyOverviewStats,
  getSubjectMonthHours,
  getSyllabusStats,
  getTaskStats,
  getTwoHourBuckets,
  safePercent,
} from '../lib/stats';
import { useStore } from '../store/useStore';
import { harmonizeSubjectColor } from '../theme/m3';
import { useTheme } from '../theme/ThemeProvider';

export default function Progress() {
  const subjects = useStore((s) => s.subjects);
  const sessions = useStore((s) => s.sessions);
  const tasks = useStore((s) => s.tasks);
  const settings = useStore((s) => s.settings);
  const updateSubject = useStore((s) => s.updateSubject);
  const navigate = useNavigate();
  const { colors } = useTheme();

  const [expandedSubjects, setExpandedSubjects] = useState<Record<string, boolean>>({});

  const overview = useMemo(() => getStudyOverviewStats(sessions), [sessions]);
  const streak = useMemo(() => getStreakStats(sessions), [sessions]);
  const taskStats = useMemo(
    () => getTaskStats(tasks, settings.weekStartsOn),
    [tasks, settings.weekStartsOn],
  );
  const syllabus = useMemo(() => getSyllabusStats(subjects), [subjects]);
  const minutesByDay = useMemo(() => getMinutesMapByDay(sessions), [sessions]);
  const goals4W = useMemo(
    () => getGoalsVsActual4Weeks(subjects, sessions),
    [subjects, sessions],
  );
  const monthStats = useMemo(
    () => getSubjectMonthHours(subjects, sessions),
    [subjects, sessions],
  );
  const hourBuckets = useMemo(() => getTwoHourBuckets(sessions), [sessions]);
  const insights = useMemo(
    () => getInsights(subjects, sessions, tasks, settings.weekStartsOn),
    [subjects, sessions, tasks, settings.weekStartsOn],
  );

  const sparseStudyData = streak.studiedDaysCount < 3;
  const monthPct = safePercent(
    monthStats.daysStudiedThisMonth,
    monthStats.daysElapsedInMonth,
  );

  const toggleExpand = (id: string) => {
    setExpandedSubjects((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleTopic = (subjectId: string, topicId: string) => {
    const target = subjects.find((s) => s.id === subjectId);
    if (!target) return;
    updateSubject(subjectId, {
      topics: target.topics.map((t) =>
        t.id === topicId
          ? {
              ...t,
              done: !t.done,
              doneAt: !t.done ? new Date().toISOString() : undefined,
            }
          : t,
      ),
    });
  };

  return (
    <div className="sf-stack">
      <div className="sf-grid-4">
        <StatCard
          label="Total studied"
          value={sessions.length === 0 ? '—' : formatHoursDecimal(overview.totalMin)}
          subtitle={`${streak.studiedDaysCount} active days`}
          icon="schedule"
        />
        <StatCard
          label="Tasks completed"
          value={taskStats.total === 0 ? '—' : `${taskStats.done}/${taskStats.total}`}
          subtitle={`${taskStats.completionRate}% completion rate`}
          icon="check_circle"
        />
        <StatCard
          label="Study streak"
          value={`${streak.currentStreak}d`}
          subtitle={`Longest: ${streak.longestStreak}d`}
          icon="local_fire_department"
        />
        <StatCard
          label="Syllabus progress"
          value={syllabus.totalTopics === 0 ? '—' : `${syllabus.pct}%`}
          subtitle={`${syllabus.doneTopics}/${syllabus.totalTopics} topics`}
          icon="school"
        />
      </div>

      {sparseStudyData ? (
        <Card variant="filled">
          <EmptyState
            icon="insights"
            title="Keep going — insights appear after 3 days of data"
            description="Log study sessions on at least 3 distinct days to unlock goals vs actual, time-of-day distribution, radar comparison, and smart insights."
            action={
              <Button icon="timer" onClick={() => navigate('/study')}>
                Start studying
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          <Card variant="filled">
            <div className="sf-stack" style={{ gap: 10 }}>
              <div className="sf-row" style={{ gap: 8 }}>
                <Icon name="auto_awesome" size={20} style={{ color: 'var(--md-sys-color-primary)' }} />
                <h3 className="t-title-medium">Progress insights</h3>
              </div>
              <div className="sf-stack" style={{ gap: 8 }}>
                {insights.map((line, i) => (
                  <div
                    key={i}
                    className="t-body-medium"
                    style={{
                      padding: '10px 12px',
                      borderRadius: 'var(--md-sys-shape-corner-medium)',
                      backgroundColor: 'var(--md-sys-color-surface)',
                      border: '1px solid var(--md-sys-color-outline-variant)',
                    }}
                  >
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <ProgressCoachCard />

          <div className="sf-grid-2">
            <ChartCard
              title="Goals vs actual (last 4 weeks)"
              subtitle="4-week target hours vs logged hours"
              isEmpty={goals4W.length === 0}
              emptyDescription="Add subjects with weekly goals to compare target vs actual."
            >
              <GroupedBar data={goals4W} />
            </ChartCard>

            <ChartCard
              title="When do I study best?"
              subtitle="Hours studied by time of day"
              isEmpty={sessions.length === 0}
              emptyDescription="Log sessions to discover your peak study hours."
            >
              <StackedBar
                data={hourBuckets}
                xKey="label"
                series={[{ key: 'hours', label: 'Hours', color: colors.tertiary }]}
              />
            </ChartCard>

            <ChartCard
              title="Subject focus balance (this month)"
              subtitle="Hours per subject compared"
              isEmpty={monthStats.rows.length < 3}
              emptyIcon="radar"
              emptyDescription="Add at least 3 subjects to compare monthly hours on the radar chart."
              height={250}
            >
              <RadarCmp data={monthStats.rows} />
            </ChartCard>

            <Card>
              <div className="sf-stack" style={{ gap: 12 }}>
                <div className="sf-row" style={{ justifyContent: 'space-between' }}>
                  <div>
                    <h3 className="t-title-medium">Study consistency</h3>
                    <p className="t-body-small" style={{ margin: '2px 0 0', color: 'var(--md-sys-color-on-surface-variant)' }}>
                      {monthStats.daysStudiedThisMonth} / {monthStats.daysElapsedInMonth} days studied this month ({monthPct}%)
                    </p>
                  </div>
                </div>
                <div
                  style={{
                    height: 8,
                    borderRadius: 'var(--md-sys-shape-corner-full)',
                    backgroundColor: 'var(--md-sys-color-surface-container-highest)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${monthPct}%`,
                      backgroundColor: 'var(--md-sys-color-primary)',
                      borderRadius: 'var(--md-sys-shape-corner-full)',
                    }}
                  />
                </div>
                <Heatmap minutesByDay={minutesByDay} weeks={12} weekStartsOn={settings.weekStartsOn} />
              </div>
            </Card>
          </div>
        </>
      )}

      <Card>
        <div className="sf-stack" style={{ gap: 12 }}>
          <div className="sf-row" style={{ justifyContent: 'space-between' }}>
            <div>
              <h3 className="t-title-medium">Syllabus progress</h3>
              <p className="t-body-small" style={{ margin: '2px 0 0', color: 'var(--md-sys-color-on-surface-variant)' }}>
                Expand any subject to check off syllabus topics.
              </p>
            </div>
            <Button size="sm" variant="text" onClick={() => navigate('/subjects')}>
              Manage subjects
            </Button>
          </div>

          {syllabus.perSubject.length === 0 ? (
            <EmptyState
              icon="book_2"
              title="No subjects yet"
              description="Create subjects and syllabus topics to track your curriculum completion."
              action={
                <Button size="sm" variant="tonal" onClick={() => navigate('/subjects')}>
                  Add subject
                </Button>
              }
            />
          ) : (
            <div className="sf-stack" style={{ gap: 10 }}>
              {syllabus.perSubject.map(({ subject, total, done, pct }) => {
                const expanded = Boolean(expandedSubjects[subject.id]);
                const accent = harmonizeSubjectColor(subject.color, colors.primary);
                return (
                  <div
                    key={subject.id}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 'var(--md-sys-shape-corner-medium)',
                      backgroundColor: 'var(--md-sys-color-surface)',
                      border: '1px solid var(--md-sys-color-outline-variant)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => toggleExpand(subject.id)}
                      aria-expanded={expanded}
                      style={{
                        width: '100%',
                        border: 'none',
                        background: 'transparent',
                        color: 'inherit',
                        cursor: 'pointer',
                        padding: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                        textAlign: 'left',
                      }}
                    >
                      <div className="sf-row" style={{ justifyContent: 'space-between', width: '100%' }}>
                        <div className="sf-row" style={{ gap: 8 }}>
                          <Icon name={subject.icon} size={20} style={{ color: accent }} />
                          <span className="t-title-small">{subject.name}</span>
                        </div>
                        <div className="sf-row" style={{ gap: 6 }}>
                          <span className="t-label-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                            {total === 0 ? 'No topics' : `${done}/${total} (${pct}%)`}
                          </span>
                          <Icon name={expanded ? 'expand_less' : 'expand_more'} size={20} />
                        </div>
                      </div>
                      <div
                        style={{
                          width: '100%',
                          height: 8,
                          borderRadius: 'var(--md-sys-shape-corner-full)',
                          backgroundColor: 'var(--md-sys-color-surface-container-highest)',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            height: '100%',
                            width: `${pct}%`,
                            backgroundColor: accent,
                            borderRadius: 'var(--md-sys-shape-corner-full)',
                          }}
                        />
                      </div>
                    </button>

                    {expanded && (
                      <div className="sf-stack" style={{ gap: 6, marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--md-sys-color-outline-variant)' }}>
                        {subject.topics.length === 0 ? (
                          <span className="t-body-small" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                            No topics added for this subject yet.
                          </span>
                        ) : (
                          subject.topics.map((topic) => (
                            <label
                              key={topic.id}
                              className="t-body-medium"
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                                cursor: 'pointer',
                                color: topic.done
                                  ? 'var(--md-sys-color-on-surface-variant)'
                                  : 'var(--md-sys-color-on-surface)',
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={topic.done}
                                onChange={() => toggleTopic(subject.id, topic.id)}
                                style={{ width: 18, height: 18, accentColor: accent }}
                              />
                              <span style={{ textDecoration: topic.done ? 'line-through' : 'none' }}>
                                {topic.title}
                              </span>
                            </label>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

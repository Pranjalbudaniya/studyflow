import { useMemo, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { ChartCard, type ChartRange } from '../components/charts/ChartCard';
import { Donut } from '../components/charts/Donut';
import { StackedBar } from '../components/charts/StackedBar';
import { TrendLine } from '../components/charts/TrendLine';
import { ManualSessionDialog } from '../components/study/ManualSessionDialog';
import { TimerCard } from '../components/study/TimerCard';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Heatmap } from '../components/ui/Heatmap';
import { Icon } from '../components/ui/Icon';
import { useSnackbar } from '../components/ui/Snackbar';
import { SubjectChip } from '../components/ui/SubjectChip';
import {
  formatHoursDecimal,
  formatMinutes,
  formatShortDate,
  todayKey,
  toLocalDateKey,
} from '../lib/dates';
import {
  getFocusTrend,
  getMinutesBySubject,
  getMinutesMapByDay,
  getStackedDailyHours,
  getStreakStats,
  getStudyOverviewStats,
  getWeeklyTrend,
} from '../lib/stats';
import { useStore } from '../store/useStore';
import { harmonizeSubjectColor } from '../theme/m3';
import { useTheme } from '../theme/ThemeProvider';
import type { StudySession } from '../types';

const RANGE_DAYS: Record<ChartRange, number> = {
  '7D': 7,
  '30D': 30,
  '12W': 84,
};

export default function Study() {
  const subjects = useStore((s) => s.subjects);
  const sessions = useStore((s) => s.sessions);
  const settings = useStore((s) => s.settings);
  const addSession = useStore((s) => s.addSession);
  const updateSession = useStore((s) => s.updateSession);
  const deleteSession = useStore((s) => s.deleteSession);
  const restoreSession = useStore((s) => s.restoreSession);
  const { colors } = useTheme();
  const { enqueueSnackbar } = useSnackbar();

  const [range, setRange] = useState<ChartRange>('30D');
  const [filterSubId, setFilterSubId] = useState<string>('all');
  const [visibleLimit, setVisibleLimit] = useState(50);
  const [manualOpen, setManualOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<StudySession | null>(null);

  const subMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);
  const daysLimit = RANGE_DAYS[range];

  const overview = useMemo(() => getStudyOverviewStats(sessions), [sessions]);
  const streak = useMemo(() => getStreakStats(sessions), [sessions]);
  const minutesByDay = useMemo(() => getMinutesMapByDay(sessions), [sessions]);

  const stackedData = useMemo(
    () => getStackedDailyHours(sessions, subjects, daysLimit),
    [sessions, subjects, daysLimit],
  );
  const hasStackedData = stackedData.some((r) => r.totalMin > 0);

  const subjectDistribution = useMemo(
    () => getMinutesBySubject(sessions, subjects, daysLimit, colors.primary),
    [sessions, subjects, daysLimit, colors.primary],
  );
  const distTotalHours = useMemo(
    () => subjectDistribution.reduce((sum, item) => sum + item.hours, 0),
    [subjectDistribution],
  );

  const weeklyTrend = useMemo(
    () => getWeeklyTrend(sessions, range === '12W' ? 12 : 8, settings.weekStartsOn),
    [sessions, range, settings.weekStartsOn],
  );
  const hasWeeklyData = weeklyTrend.some((w) => w.minutes > 0);

  const focusTrend = useMemo(
    () => getFocusTrend(sessions, daysLimit),
    [sessions, daysLimit],
  );

  const stackedSeries = useMemo(() => {
    const base = subjects.slice(0, 8).map((s) => ({
      key: s.id,
      label: s.name,
      color: harmonizeSubjectColor(s.color, colors.primary),
    }));
    const hasDeleted = sessions.some((ses) => !subMap.has(ses.subjectId));
    if (hasDeleted) {
      base.push({ key: '__deleted__', label: 'Deleted subject', color: '#787579' });
    }
    return base;
  }, [subjects, sessions, subMap, colors.primary]);

  const filteredSessions = useMemo(() => {
    const sorted = [...sessions].sort((a, b) => b.start.localeCompare(a.start));
    if (filterSubId === 'all') return sorted;
    if (filterSubId === '__deleted__') {
      return sorted.filter((s) => !subMap.has(s.subjectId));
    }
    return sorted.filter((s) => s.subjectId === filterSubId);
  }, [sessions, filterSubId, subMap]);

  const groupedSessions = useMemo(() => {
    const slice = filteredSessions.slice(0, visibleLimit);
    const groups: Array<{ dateKey: string; label: string; totalMin: number; items: StudySession[] }> = [];
    const today = todayKey();

    for (const ses of slice) {
      const dk = toLocalDateKey(ses.start);
      let group = groups[groups.length - 1];
      if (!group || group.dateKey !== dk) {
        group = {
          dateKey: dk,
          label: dk === today ? 'Today' : formatShortDate(dk),
          totalMin: 0,
          items: [],
        };
        groups.push(group);
      }
      group.totalMin += ses.durationMin;
      group.items.push(ses);
    }
    return groups;
  }, [filteredSessions, visibleLimit]);

  const handleOpenManual = () => {
    setEditingSession(null);
    setManualOpen(true);
  };

  return (
    <div className="sf-stack">
      <div className="sf-row" style={{ justifyContent: 'space-between' }}>
        <div>
          <h2 className="t-title-large">Focus timer &amp; logs</h2>
          <p className="t-body-medium" style={{ margin: '4px 0 0', color: 'var(--md-sys-color-on-surface-variant)' }}>
            Timestamp-synced Pomodoro &amp; stopwatch that persists across pages and reloads.
          </p>
        </div>
        <Button
          variant="tonal"
          icon="add"
          disabled={subjects.length === 0}
          onClick={handleOpenManual}
        >
          Log manual session
        </Button>
      </div>

      <TimerCard />

      <div className="sf-grid-4">
        <Card>
          <span className="t-label-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Total studied
          </span>
          <div className="t-headline-small" style={{ marginTop: 4 }}>
            {sessions.length === 0 ? '—' : formatHoursDecimal(overview.totalMin)}
          </div>
        </Card>
        <Card>
          <span className="t-label-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Daily average
          </span>
          <div className="t-headline-small" style={{ marginTop: 4 }}>
            {sessions.length === 0 ? '—' : formatMinutes(overview.dailyAvgMin)}
          </div>
        </Card>
        <Card>
          <span className="t-label-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Best day / longest
          </span>
          <div className="t-headline-small" style={{ marginTop: 4 }}>
            {sessions.length === 0
              ? '—'
              : `${formatHoursDecimal(overview.bestDayMin)} / ${formatMinutes(overview.longestSessionMin)}`}
          </div>
        </Card>
        <Card>
          <span className="t-label-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Current / best streak
          </span>
          <div className="t-headline-small" style={{ marginTop: 4 }}>
            {streak.currentStreak}d / {streak.longestStreak}d
          </div>
        </Card>
      </div>

      <div className="sf-grid-2">
        <ChartCard
          title="Study hours per day"
          subtitle="Stacked by subject"
          range={range}
          onRangeChange={setRange}
          isEmpty={!hasStackedData}
          emptyDescription="Log your first session to see daily study hours."
          emptyAction={
            subjects.length > 0 ? (
              <Button size="sm" variant="tonal" icon="add" onClick={handleOpenManual}>
                Log session
              </Button>
            ) : undefined
          }
        >
          <StackedBar data={stackedData} xKey="label" series={stackedSeries} />
        </ChartCard>

        <ChartCard
          title="Subject distribution"
          subtitle={`Last ${daysLimit} days`}
          range={range}
          onRangeChange={setRange}
          isEmpty={subjectDistribution.length === 0}
          emptyIcon="donut_large"
          emptyDescription="Log your first session to compare subject balance."
        >
          <Donut
            data={subjectDistribution.map((s) => ({
              name: s.name,
              value: s.hours,
              color: s.color,
            }))}
            centerValue={`${distTotalHours.toFixed(1)}h`}
            centerLabel="total"
          />
        </ChartCard>

        <ChartCard
          title="Weekly trend"
          subtitle="Total hours per week"
          range={range}
          onRangeChange={setRange}
          isEmpty={!hasWeeklyData}
          emptyIcon="trending_up"
          emptyDescription="Log your first session to track weekly momentum."
        >
          <TrendLine
            data={weeklyTrend.map((w) => ({ label: w.label, hours: w.hours }))}
            xKey="label"
            yKey="hours"
            seriesLabel="Study hours"
            valueSuffix="h"
          />
        </ChartCard>

        <Card>
          <div className="sf-stack" style={{ gap: 12 }}>
            <div>
              <h3 className="t-title-medium">12-week consistency heatmap</h3>
              <p className="t-body-small" style={{ margin: '2px 0 0', color: 'var(--md-sys-color-on-surface-variant)' }}>
                Daily focus intensity over the last 12 weeks
              </p>
            </div>
            {sessions.length === 0 ? (
              <EmptyState
                icon="grid_on"
                title="No activity logged yet"
                description="Log your first session to light up your study heatmap."
              />
            ) : (
              <Heatmap minutesByDay={minutesByDay} weeks={12} weekStartsOn={settings.weekStartsOn} />
            )}
          </div>
        </Card>
      </div>

      {focusTrend.length > 0 && (
        <ChartCard
          title="Average focus rating over time"
          subtitle="1 (scattered) to 5 (deep flow)"
          range={range}
          onRangeChange={setRange}
          height={210}
        >
          <TrendLine
            data={focusTrend.map((f) => ({ label: f.label, avgRating: f.avgRating }))}
            xKey="label"
            yKey="avgRating"
            seriesLabel="Focus rating"
            color={colors.tertiary}
            valueSuffix="/5"
            yDomain={[1, 5]}
          />
        </ChartCard>
      )}

      <Card>
        <div className="sf-stack" style={{ gap: 14 }}>
          <div className="sf-row" style={{ justifyContent: 'space-between' }}>
            <h3 className="t-title-medium">Session history ({filteredSessions.length})</h3>
          </div>

          <div className="sf-row" style={{ gap: 8 }}>
            <button
              type="button"
              className={`m3-chip ${filterSubId === 'all' ? 'selected' : ''}`}
              onClick={() => {
                setFilterSubId('all');
                setVisibleLimit(50);
              }}
            >
              All subjects
            </button>
            {subjects.map((sub) => (
              <button
                key={sub.id}
                type="button"
                className={`m3-chip ${filterSubId === sub.id ? 'selected' : ''}`}
                onClick={() => {
                  setFilterSubId(sub.id);
                  setVisibleLimit(50);
                }}
              >
                {sub.name}
              </button>
            ))}
          </div>

          {groupedSessions.length === 0 ? (
            <EmptyState
              icon="history"
              title="No sessions logged"
              description={
                filterSubId === 'all'
                  ? 'Start the focus timer above or log a past study session manually.'
                  : 'No study sessions match the selected subject filter.'
              }
              action={
                filterSubId !== 'all' ? (
                  <Button variant="tonal" onClick={() => setFilterSubId('all')}>
                    Show all subjects
                  </Button>
                ) : subjects.length > 0 ? (
                  <Button variant="tonal" icon="add" onClick={handleOpenManual}>
                    Log first session
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className="sf-stack" style={{ gap: 16 }}>
              {groupedSessions.map((group) => (
                <div key={group.dateKey} className="sf-stack" style={{ gap: 8 }}>
                  <div
                    className="sf-row"
                    style={{
                      justifyContent: 'space-between',
                      paddingBottom: 4,
                      borderBottom: '1px solid var(--md-sys-color-outline-variant)',
                    }}
                  >
                    <span className="t-title-small">{group.label}</span>
                    <span className="t-label-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                      {formatMinutes(group.totalMin)}
                    </span>
                  </div>

                  {group.items.map((ses) => {
                    const subject = subMap.get(ses.subjectId);
                    return (
                      <div
                        key={ses.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          padding: '10px 12px',
                          borderRadius: 'var(--md-sys-shape-corner-medium)',
                          backgroundColor: 'var(--md-sys-color-surface)',
                        }}
                      >
                        <div className="sf-stack" style={{ gap: 4, minWidth: 0, flex: 1 }}>
                          <div className="sf-row" style={{ gap: 8 }}>
                            <SubjectChip subject={subject} compact />
                            <span className="t-label-medium">{formatMinutes(ses.durationMin)}</span>
                            <span className="t-body-small" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                              {format(parseISO(ses.start), 'HH:mm')} · {ses.mode}
                            </span>
                            {ses.focusRating && (
                              <span
                                className="t-label-small"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: 2, color: 'var(--md-sys-color-tertiary)' }}
                              >
                                <Icon name="star" size={14} />
                                {ses.focusRating}/5
                              </span>
                            )}
                          </div>
                          {ses.note && (
                            <span
                              className="t-body-small"
                              style={{
                                color: 'var(--md-sys-color-on-surface-variant)',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                              title={ses.note}
                            >
                              {ses.note}
                            </span>
                          )}
                        </div>

                        <div className="sf-row" style={{ gap: 2, flexShrink: 0 }}>
                          <button
                            type="button"
                            className="sf-icon-btn m3-interactive"
                            onClick={() => {
                              setEditingSession(ses);
                              setManualOpen(true);
                            }}
                            aria-label="Edit session"
                          >
                            <Icon name="edit" size={18} />
                          </button>
                          <button
                            type="button"
                            className="sf-icon-btn m3-interactive"
                            style={{ color: 'var(--md-sys-color-error)' }}
                            onClick={() => {
                              deleteSession(ses.id);
                              enqueueSnackbar({
                                message: 'Session deleted',
                                actionLabel: 'Undo',
                                onAction: () => restoreSession(ses),
                              });
                            }}
                            aria-label="Delete session"
                          >
                            <Icon name="delete" size={18} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}

              {filteredSessions.length > visibleLimit && (
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <Button
                    variant="tonal"
                    onClick={() => setVisibleLimit((prev) => prev + 50)}
                  >
                    Show more ({filteredSessions.length - visibleLimit} remaining)
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </Card>

      <ManualSessionDialog
        open={manualOpen}
        initial={editingSession}
        onClose={() => setManualOpen(false)}
        onSave={(data) => {
          if (editingSession) {
            updateSession(editingSession.id, data);
            enqueueSnackbar({ message: 'Session updated' });
          } else {
            addSession(data);
            enqueueSnackbar({ message: `Logged ${data.durationMin} min session` });
          }
        }}
      />
    </div>
  );
}

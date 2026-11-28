import { useNavigate } from 'react-router-dom';
import { formatHoursDecimal, formatShortDate, minutesToHHMM } from '../../lib/dates';
import type { SubjectWeeklyGoalProgress } from '../../lib/stats';
import { harmonizeSubjectColor } from '../../theme/m3';
import { useTheme } from '../../theme/ThemeProvider';
import type { Subject, Task, TimetableBlock } from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { Icon } from '../ui/Icon';
import { ProgressRing } from '../ui/ProgressRing';
import { SubjectChip } from '../ui/SubjectChip';

export function TodayTimetableCard({
  blocks,
  subMap,
  nowMin,
}: {
  blocks: TimetableBlock[];
  subMap: Map<string, Subject>;
  nowMin: number;
}) {
  const navigate = useNavigate();
  const { colors } = useTheme();

  return (
    <Card>
      <div className="sf-stack" style={{ gap: 12 }}>
        <div className="sf-row" style={{ justifyContent: 'space-between' }}>
          <h3 className="t-title-medium">Today&apos;s timetable</h3>
          <Button size="sm" variant="text" onClick={() => navigate('/timetable')}>
            Full week
          </Button>
        </div>

        {blocks.length === 0 ? (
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
            {blocks.map((blk) => {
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
                    <div
                      className="t-title-small"
                      style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    >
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
  );
}

export function DueSoonCard({
  tasks,
  subMap,
  today,
  onComplete,
}: {
  tasks: Task[];
  subMap: Map<string, Subject>;
  today: string;
  onComplete: (task: Task) => void;
}) {
  const navigate = useNavigate();

  return (
    <Card>
      <div className="sf-stack" style={{ gap: 12 }}>
        <div className="sf-row" style={{ justifyContent: 'space-between' }}>
          <h3 className="t-title-medium">Due soon</h3>
          <Button size="sm" variant="text" onClick={() => navigate('/tasks')}>
            All tasks
          </Button>
        </div>

        {tasks.length === 0 ? (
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
            {tasks.map((task) => {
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
                    onClick={() => onComplete(task)}
                    aria-label={`Complete ${task.title}`}
                  >
                    <Icon name="radio_button_unchecked" size={20} />
                  </button>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      className="t-title-small"
                      style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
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
  );
}

export function WeeklyGoalsCard({ items }: { items: SubjectWeeklyGoalProgress[] }) {
  const navigate = useNavigate();
  const { colors } = useTheme();

  return (
    <Card>
      <div className="sf-stack" style={{ gap: 12 }}>
        <div className="sf-row" style={{ justifyContent: 'space-between' }}>
          <h3 className="t-title-medium">Weekly subject goals</h3>
          <Button size="sm" variant="text" onClick={() => navigate('/subjects')}>
            Subjects
          </Button>
        </div>

        {items.length === 0 ? (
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
            {items.map(({ subject, studiedMin, goalMin, pct }) => {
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
                      style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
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
  );
}

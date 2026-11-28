import { formatShortDate, todayKey } from '../../lib/dates';
import type { Subject, Task } from '../../types';
import { Checkbox } from '../ui/Checkbox';
import { Icon } from '../ui/Icon';
import { SubjectChip } from '../ui/SubjectChip';

interface TaskCardItemProps {
  task: Task;
  subject?: Subject;
  showMoveButtons?: boolean;
  onToggleDone: (task: Task) => void;
  onStatusChange: (task: Task, status: Task['status']) => void;
  onToggleSubtask: (task: Task, subtaskId: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const PRIORITY_COLORS: Record<Task['priority'], { bg: string; fg: string }> = {
  high: {
    bg: 'var(--md-sys-color-error-container)',
    fg: 'var(--md-sys-color-on-error-container)',
  },
  medium: {
    bg: 'var(--md-sys-color-tertiary-container)',
    fg: 'var(--md-sys-color-on-tertiary-container)',
  },
  low: {
    bg: 'var(--md-sys-color-surface-container-highest)',
    fg: 'var(--md-sys-color-on-surface-variant)',
  },
};

export function TaskCardItem({
  task,
  subject,
  showMoveButtons = false,
  onToggleDone,
  onStatusChange,
  onToggleSubtask,
  onEdit,
  onDelete,
}: TaskCardItemProps) {
  const today = todayKey();
  const isOverdue = Boolean(task.due && task.status !== 'done' && task.due < today);
  const isDueToday = Boolean(task.due && task.status !== 'done' && task.due === today);
  const doneSubs = task.subtasks.filter((s) => s.done).length;
  const pStyle = PRIORITY_COLORS[task.priority];

  return (
    <div
      style={{
        padding: '12px 14px',
        borderRadius: 'var(--md-sys-shape-corner-medium)',
        backgroundColor: isOverdue
          ? 'color-mix(in srgb, var(--md-sys-color-error-container) 38%, var(--md-sys-color-surface))'
          : 'var(--md-sys-color-surface)',
        border: isOverdue
          ? '1px solid color-mix(in srgb, var(--md-sys-color-error) 45%, transparent)'
          : '1px solid var(--md-sys-color-outline-variant)',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <button
          type="button"
          className="sf-icon-btn"
          style={{
            width: 36,
            height: 36,
            margin: '-4px 0 0 -4px',
            color:
              task.status === 'done'
                ? 'var(--md-sys-color-primary)'
                : 'var(--md-sys-color-on-surface-variant)',
          }}
          onClick={() => onToggleDone(task)}
          aria-label={task.status === 'done' ? `Reopen ${task.title}` : `Complete ${task.title}`}
        >
          <Icon
            name={task.status === 'done' ? 'check_circle' : 'radio_button_unchecked'}
            size={22}
          />
        </button>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            className="t-title-small"
            title={task.title}
            style={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              textDecoration: task.status === 'done' ? 'line-through' : 'none',
              color:
                task.status === 'done'
                  ? 'var(--md-sys-color-on-surface-variant)'
                  : 'var(--md-sys-color-on-surface)',
            }}
          >
            {task.title}
          </div>

          {task.notes && (
            <p
              className="t-body-small"
              style={{
                margin: '2px 0 0',
                color: 'var(--md-sys-color-on-surface-variant)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {task.notes}
            </p>
          )}
        </div>

        <div className="sf-row" style={{ gap: 2, flexShrink: 0 }}>
          <button
            type="button"
            className="sf-icon-btn"
            style={{ width: 34, height: 34 }}
            onClick={() => onEdit(task)}
            aria-label={`Edit ${task.title}`}
          >
            <Icon name="edit" size={18} />
          </button>
          <button
            type="button"
            className="sf-icon-btn"
            style={{ width: 34, height: 34, color: 'var(--md-sys-color-error)' }}
            onClick={() => onDelete(task)}
            aria-label={`Delete ${task.title}`}
          >
            <Icon name="delete" size={18} />
          </button>
        </div>
      </div>

      <div className="sf-row" style={{ gap: 6 }}>
        {task.subjectId && <SubjectChip subject={subject} compact />}

        <span
          className="t-label-small"
          style={{
            padding: '2px 8px',
            borderRadius: 'var(--md-sys-shape-corner-small)',
            backgroundColor: pStyle.bg,
            color: pStyle.fg,
            textTransform: 'capitalize',
          }}
        >
          {task.priority}
        </span>

        {task.due && (
          <span
            className="t-label-small"
            style={{
              padding: '2px 8px',
              borderRadius: 'var(--md-sys-shape-corner-small)',
              backgroundColor: isOverdue
                ? 'var(--md-sys-color-error-container)'
                : isDueToday
                  ? 'var(--md-sys-color-primary-container)'
                  : 'var(--md-sys-color-surface-container-highest)',
              color: isOverdue
                ? 'var(--md-sys-color-on-error-container)'
                : isDueToday
                  ? 'var(--md-sys-color-on-primary-container)'
                  : 'var(--md-sys-color-on-surface-variant)',
            }}
          >
            {isOverdue ? 'Overdue · ' : isDueToday ? 'Today · ' : ''}
            {formatShortDate(task.due)}
          </span>
        )}

        {task.subtasks.length > 0 && (
          <span className="t-label-small" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            {doneSubs}/{task.subtasks.length} subtasks
          </span>
        )}
      </div>

      {task.subtasks.length > 0 && (
        <div className="sf-stack" style={{ gap: 4, paddingLeft: 10 }}>
          {task.subtasks.map((st) => (
            <div
              key={st.id}
              onClick={() => onToggleSubtask(task, st.id)}
              className="t-body-small"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                cursor: 'pointer',
                color: st.done
                  ? 'var(--md-sys-color-on-surface-variant)'
                  : 'var(--md-sys-color-on-surface)',
              }}
            >
              <Checkbox
                checked={st.done}
                onChange={() => onToggleSubtask(task, st.id)}
                ariaLabel={`Toggle subtask ${st.title}`}
              />
              <span style={{ textDecoration: st.done ? 'line-through' : 'none' }}>
                {st.title}
              </span>
            </div>
          ))}
        </div>
      )}

      {showMoveButtons && (
        <div className="sf-row" style={{ gap: 6, marginTop: 2 }}>
          {(
            [
              { id: 'todo', label: 'To do' },
              { id: 'doing', label: 'Doing' },
              { id: 'done', label: 'Done' },
            ] as const
          ).map((st) => (
            <button
              key={st.id}
              type="button"
              className={`m3-chip ${task.status === st.id ? 'selected' : ''}`}
              style={{ minHeight: 28, padding: '0 8px', fontSize: 11 }}
              onClick={() => onStatusChange(task, st.id)}
            >
              {st.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

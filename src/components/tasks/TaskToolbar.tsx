import type { Subject, Task } from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Icon } from '../ui/Icon';

export type TaskViewMode = 'list' | 'board';
export type StatusFilter = 'all' | 'todo' | 'doing' | 'done';
export type SortKey = 'due' | 'priority' | 'created';

interface TaskToolbarProps {
  viewMode: TaskViewMode;
  onViewModeChange: (mode: TaskViewMode) => void;
  search: string;
  onSearchChange: (q: string) => void;
  sortBy: SortKey;
  onSortChange: (sort: SortKey) => void;
  statusFilter: StatusFilter;
  onStatusFilterChange: (st: StatusFilter) => void;
  onlyOverdue: boolean;
  onToggleOverdue: () => void;
  onlyDueToday: boolean;
  onToggleDueToday: () => void;
  priorityFilter: 'all' | Task['priority'];
  onPriorityFilterChange: (p: 'all' | Task['priority']) => void;
  subjectFilter: string;
  onSubjectFilterChange: (id: string) => void;
  subjects: Subject[];
  hasFilters: boolean;
  onClearFilters: () => void;
}

export function TaskToolbar({
  viewMode,
  onViewModeChange,
  search,
  onSearchChange,
  sortBy,
  onSortChange,
  statusFilter,
  onStatusFilterChange,
  onlyOverdue,
  onToggleOverdue,
  onlyDueToday,
  onToggleDueToday,
  priorityFilter,
  onPriorityFilterChange,
  subjectFilter,
  onSubjectFilterChange,
  subjects,
  hasFilters,
  onClearFilters,
}: TaskToolbarProps) {
  return (
    <Card>
      <div className="sf-stack" style={{ gap: 12 }}>
        <div className="sf-row" style={{ justifyContent: 'space-between' }}>
          <div className="m3-segmented" role="group" aria-label="Task view mode">
            <button
              type="button"
              className={`m3-segmented-btn ${viewMode === 'list' ? 'selected' : ''}`}
              onClick={() => onViewModeChange('list')}
            >
              <Icon name="view_list" size={18} />
              List
            </button>
            <button
              type="button"
              className={`m3-segmented-btn ${viewMode === 'board' ? 'selected' : ''}`}
              onClick={() => onViewModeChange('board')}
            >
              <Icon name="view_kanban" size={18} />
              Board
            </button>
          </div>

          <div className="sf-row" style={{ flex: 1, justifyContent: 'flex-end', minWidth: 220 }}>
            <div style={{ position: 'relative', flex: '1 1 180px', maxWidth: 280 }}>
              <input
                type="search"
                className="m3-input"
                style={{ paddingLeft: 38, minHeight: 42 }}
                placeholder="Search tasks..."
                aria-label="Search tasks"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
              />
              <Icon
                name="search"
                size={18}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--md-sys-color-on-surface-variant)',
                  pointerEvents: 'none',
                }}
              />
            </div>

            <select
              className="m3-select"
              style={{ width: 'auto', minHeight: 42 }}
              aria-label="Sort tasks"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortKey)}
            >
              <option value="due">Sort: Due date</option>
              <option value="priority">Sort: Priority</option>
              <option value="created">Sort: Created</option>
            </select>
          </div>
        </div>

        <div className="sf-row" style={{ gap: 8 }}>
          {(['all', 'todo', 'doing', 'done'] as const).map((st) => (
            <button
              key={st}
              type="button"
              className={`m3-chip ${statusFilter === st ? 'selected' : ''}`}
              onClick={() => onStatusFilterChange(st)}
            >
              {st === 'all' ? 'All' : st === 'todo' ? 'To do' : st === 'doing' ? 'Doing' : 'Done'}
            </button>
          ))}

          <button
            type="button"
            className={`m3-chip ${onlyOverdue ? 'selected' : ''}`}
            onClick={onToggleOverdue}
          >
            Overdue
          </button>
          <button
            type="button"
            className={`m3-chip ${onlyDueToday ? 'selected' : ''}`}
            onClick={onToggleDueToday}
          >
            Due today
          </button>

          <select
            className="m3-select"
            style={{ width: 'auto', minHeight: 36, padding: '4px 10px', fontSize: 13 }}
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => onPriorityFilterChange(e.target.value as 'all' | Task['priority'])}
          >
            <option value="all">Priority: All</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select
            className="m3-select"
            style={{ width: 'auto', minHeight: 36, padding: '4px 10px', fontSize: 13 }}
            aria-label="Filter by subject"
            value={subjectFilter}
            onChange={(e) => onSubjectFilterChange(e.target.value)}
          >
            <option value="all">Subject: All</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          {hasFilters && (
            <Button size="sm" variant="text" onClick={onClearFilters}>
              Clear filters
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

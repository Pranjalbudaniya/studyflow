import type { Subject, Task } from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Icon } from '../ui/Icon';
import { Select } from '../ui/Select';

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

            <Select
              compact
              aria-label="Sort tasks"
              value={sortBy}
              options={[
                { value: 'due', label: 'Sort: Due date' },
                { value: 'priority', label: 'Sort: Priority' },
                { value: 'created', label: 'Sort: Created' },
              ]}
              onChange={(val) => onSortChange(val as SortKey)}
            />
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

          <Select
            compact
            aria-label="Filter by priority"
            value={priorityFilter}
            options={[
              { value: 'all', label: 'Priority: All' },
              { value: 'high', label: 'High' },
              { value: 'medium', label: 'Medium' },
              { value: 'low', label: 'Low' },
            ]}
            onChange={(val) => onPriorityFilterChange(val as 'all' | Task['priority'])}
          />

          <Select
            compact
            aria-label="Filter by subject"
            value={subjectFilter}
            options={[
              { value: 'all', label: 'Subject: All' },
              ...subjects.map((s) => ({ value: s.id, label: s.name })),
            ]}
            onChange={onSubjectFilterChange}
          />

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

import React, { useMemo, useState } from 'react';
import { TaskCardItem } from '../components/tasks/TaskCardItem';
import { TaskCharts } from '../components/tasks/TaskCharts';
import { TaskFormDialog } from '../components/tasks/TaskFormDialog';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Icon } from '../components/ui/Icon';
import { useSnackbar } from '../components/ui/Snackbar';
import { todayKey } from '../lib/dates';
import { MAX_TITLE_LEN } from '../lib/schemas';
import { useStore } from '../store/useStore';
import type { Task } from '../types';

type ViewMode = 'list' | 'board';
type StatusFilter = 'all' | 'todo' | 'doing' | 'done';
type SortKey = 'due' | 'priority' | 'created';

const PRIORITY_RANK: Record<Task['priority'], number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export default function Tasks() {
  const tasks = useStore((s) => s.tasks);
  const subjects = useStore((s) => s.subjects);
  const addTask = useStore((s) => s.addTask);
  const updateTask = useStore((s) => s.updateTask);
  const deleteTask = useStore((s) => s.deleteTask);
  const restoreTask = useStore((s) => s.restoreTask);
  const { enqueueSnackbar } = useSnackbar();

  const [quickTitle, setQuickTitle] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | Task['priority']>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [onlyOverdue, setOnlyOverdue] = useState(false);
  const [onlyDueToday, setOnlyDueToday] = useState(false);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('due');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [defaultStatus, setDefaultStatus] = useState<Task['status']>('todo');

  const subMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);
  const today = todayKey();
  const allTasksDone = tasks.length > 0 && tasks.every((t) => t.status === 'done');

  const hasFilters =
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    subjectFilter !== 'all' ||
    onlyOverdue ||
    onlyDueToday ||
    search.trim().length > 0;

  const clearFilters = () => {
    setStatusFilter('all');
    setPriorityFilter('all');
    setSubjectFilter('all');
    setOnlyOverdue(false);
    setOnlyDueToday(false);
    setSearch('');
  };

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = tasks.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (subjectFilter !== 'all' && t.subjectId !== subjectFilter) return false;
      if (onlyOverdue && !(t.due && t.status !== 'done' && t.due < today)) return false;
      if (onlyDueToday && !(t.due && t.status !== 'done' && t.due === today)) return false;
      if (q) {
        const matchTitle = t.title.toLowerCase().includes(q);
        const matchNotes = (t.notes ?? '').toLowerCase().includes(q);
        if (!matchTitle && !matchNotes) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (a.status === 'done' && b.status !== 'done') return 1;
      if (a.status !== 'done' && b.status === 'done') return -1;
      if (sortBy === 'priority') {
        return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      }
      if (sortBy === 'created') {
        return b.createdAt.localeCompare(a.createdAt);
      }
      if (a.due && b.due) return a.due.localeCompare(b.due);
      if (a.due) return -1;
      if (b.due) return 1;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [tasks, statusFilter, priorityFilter, subjectFilter, onlyOverdue, onlyDueToday, search, sortBy, today]);

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const title = quickTitle.trim();
    if (!title || title.length > MAX_TITLE_LEN) return;
    addTask({
      title,
      priority: 'medium',
      status: 'todo',
      subtasks: [],
      subjectId: subjectFilter !== 'all' ? subjectFilter : undefined,
    });
    setQuickTitle('');
    enqueueSnackbar({ message: 'Task added' });
  };

  const handleToggleDone = (task: Task) => {
    const prevStatus = task.status;
    const nextStatus: Task['status'] = task.status === 'done' ? 'todo' : 'done';
    updateTask(task.id, { status: nextStatus });
    if (nextStatus === 'done') {
      enqueueSnackbar({
        message: `Completed "${task.title}"`,
        actionLabel: 'Undo',
        onAction: () => updateTask(task.id, { status: prevStatus }),
      });
    }
  };

  const handleDelete = (task: Task) => {
    deleteTask(task.id);
    enqueueSnackbar({
      message: `Deleted "${task.title}"`,
      actionLabel: 'Undo',
      onAction: () => restoreTask(task),
    });
  };

  const handleToggleSubtask = (task: Task, subtaskId: string) => {
    updateTask(task.id, {
      subtasks: task.subtasks.map((st) =>
        st.id === subtaskId ? { ...st, done: !st.done } : st,
      ),
    });
  };

  const openNewDialog = (status: Task['status'] = 'todo') => {
    setEditing(null);
    setDefaultStatus(status);
    setDialogOpen(true);
  };

  return (
    <div className="sf-stack">
      <Card variant="filled">
        <form onSubmit={handleQuickAdd} className="sf-row" style={{ flexWrap: 'nowrap' }}>
          <input
            type="text"
            className="m3-input"
            maxLength={MAX_TITLE_LEN}
            placeholder="Quick-add task and press Enter..."
            aria-label="Quick add task"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
          />
          <Button type="submit" icon="add" disabled={!quickTitle.trim()}>
            Add
          </Button>
        </form>
      </Card>

      {allTasksDone && (
        <Card
          style={{
            backgroundColor: 'var(--md-sys-color-primary-container)',
            color: 'var(--md-sys-color-on-primary-container)',
          }}
        >
          <div className="sf-row" style={{ justifyContent: 'space-between' }}>
            <div className="sf-row" style={{ gap: 10 }}>
              <Icon name="auto_awesome" size={24} />
              <div>
                <div className="t-title-medium">All tasks complete!</div>
                <div className="t-body-small">Every item on your list is checked off.</div>
              </div>
            </div>
            <Button variant="filled" icon="add" onClick={() => openNewDialog('todo')}>
              Add next goal
            </Button>
          </div>
        </Card>
      )}

      <TaskCharts tasks={tasks} />

      <Card>
        <div className="sf-stack" style={{ gap: 12 }}>
          <div className="sf-row" style={{ justifyContent: 'space-between' }}>
            <div className="m3-segmented" role="group" aria-label="Task view mode">
              <button
                type="button"
                className={`m3-segmented-btn ${viewMode === 'list' ? 'selected' : ''}`}
                onClick={() => setViewMode('list')}
              >
                <Icon name="view_list" size={18} />
                List
              </button>
              <button
                type="button"
                className={`m3-segmented-btn ${viewMode === 'board' ? 'selected' : ''}`}
                onClick={() => setViewMode('board')}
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
                  onChange={(e) => setSearch(e.target.value)}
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
                onChange={(e) => setSortBy(e.target.value as SortKey)}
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
                onClick={() => setStatusFilter(st)}
              >
                {st === 'all' ? 'All' : st === 'todo' ? 'To do' : st === 'doing' ? 'Doing' : 'Done'}
              </button>
            ))}

            <button
              type="button"
              className={`m3-chip ${onlyOverdue ? 'selected' : ''}`}
              onClick={() => {
                setOnlyOverdue((v) => !v);
                if (!onlyOverdue) setOnlyDueToday(false);
              }}
            >
              Overdue
            </button>
            <button
              type="button"
              className={`m3-chip ${onlyDueToday ? 'selected' : ''}`}
              onClick={() => {
                setOnlyDueToday((v) => !v);
                if (!onlyDueToday) setOnlyOverdue(false);
              }}
            >
              Due today
            </button>

            <select
              className="m3-select"
              style={{ width: 'auto', minHeight: 36, padding: '4px 10px', fontSize: 13 }}
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as 'all' | Task['priority'])}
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
              onChange={(e) => setSubjectFilter(e.target.value)}
            >
              <option value="all">Subject: All</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            {hasFilters && (
              <Button size="sm" variant="text" onClick={clearFilters}>
                Clear filters
              </Button>
            )}
          </div>
        </div>
      </Card>

      {tasks.length === 0 ? (
        <Card>
          <EmptyState
            icon="checklist"
            title="No tasks yet"
            description="Quick-add an assignment above or create a detailed task with subtasks and due dates."
            action={
              <Button icon="add" onClick={() => openNewDialog('todo')}>
                Add task
              </Button>
            }
          />
        </Card>
      ) : filteredTasks.length === 0 ? (
        <Card>
          <EmptyState
            icon="search"
            title="No matches"
            description="No tasks match your active search or filter criteria."
            action={
              <Button variant="tonal" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        </Card>
      ) : viewMode === 'list' ? (
        <div className="sf-stack" style={{ gap: 10 }}>
          {filteredTasks.map((task) => (
            <TaskCardItem
              key={task.id}
              task={task}
              subject={task.subjectId ? subMap.get(task.subjectId) : undefined}
              onToggleDone={handleToggleDone}
              onStatusChange={(t, status) => updateTask(t.id, { status })}
              onToggleSubtask={handleToggleSubtask}
              onEdit={(t) => {
                setEditing(t);
                setDialogOpen(true);
              }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 16,
            alignItems: 'start',
          }}
        >
          {(
            [
              { status: 'todo', title: 'To do' },
              { status: 'doing', title: 'Doing' },
              { status: 'done', title: 'Done' },
            ] as const
          ).map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col.status);
            return (
              <Card key={col.status} variant="filled" style={{ padding: 14 }}>
                <div className="sf-stack" style={{ gap: 10 }}>
                  <div className="sf-row" style={{ justifyContent: 'space-between' }}>
                    <h3 className="t-title-medium">
                      {col.title} ({colTasks.length})
                    </h3>
                    <button
                      type="button"
                      className="sf-icon-btn"
                      style={{ width: 34, height: 34 }}
                      aria-label={`Add task in ${col.title}`}
                      onClick={() => openNewDialog(col.status)}
                    >
                      <Icon name="add" size={20} />
                    </button>
                  </div>

                  {colTasks.length === 0 ? (
                    <div
                      className="t-body-small"
                      style={{
                        padding: '16px 8px',
                        textAlign: 'center',
                        color: 'var(--md-sys-color-on-surface-variant)',
                      }}
                    >
                      No tasks in {col.title}
                    </div>
                  ) : (
                    colTasks.map((task) => (
                      <TaskCardItem
                        key={task.id}
                        task={task}
                        subject={task.subjectId ? subMap.get(task.subjectId) : undefined}
                        showMoveButtons
                        onToggleDone={handleToggleDone}
                        onStatusChange={(t, status) => updateTask(t.id, { status })}
                        onToggleSubtask={handleToggleSubtask}
                        onEdit={(t) => {
                          setEditing(t);
                          setDialogOpen(true);
                        }}
                        onDelete={handleDelete}
                      />
                    ))
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <button
        type="button"
        className="m3-fab m3-interactive"
        onClick={() => openNewDialog('todo')}
        aria-label="New task"
      >
        <md-ripple />
        <Icon name="add" size={24} />
        <span>New task</span>
      </button>

      <TaskFormDialog
        open={dialogOpen}
        initial={editing}
        defaultStatus={defaultStatus}
        onClose={() => setDialogOpen(false)}
        onSave={(data) => {
          if (editing) {
            updateTask(editing.id, data);
            enqueueSnackbar({ message: 'Task updated' });
          } else {
            addTask(data);
            enqueueSnackbar({ message: 'Task created' });
          }
        }}
      />
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import { TaskCardItem } from '../components/tasks/TaskCardItem';
import { TaskCharts } from '../components/tasks/TaskCharts';
import { TaskFormDialog } from '../components/tasks/TaskFormDialog';
import {
  TaskToolbar,
  type SortKey,
  type StatusFilter,
  type TaskViewMode,
} from '../components/tasks/TaskToolbar';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Icon } from '../components/ui/Icon';
import { useSnackbar } from '../components/ui/Snackbar';
import { todayKey } from '../lib/dates';
import { MAX_TITLE_LEN } from '../lib/schemas';
import { useStore } from '../store/useStore';
import type { Task } from '../types';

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
  const [viewMode, setViewMode] = useState<TaskViewMode>('list');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | Task['priority']>('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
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
      if (sortBy === 'priority') return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      if (sortBy === 'created') return b.createdAt.localeCompare(a.createdAt);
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
      subtasks: task.subtasks.map((st) => (st.id === subtaskId ? { ...st, done: !st.done } : st)),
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

      <TaskToolbar
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        search={search}
        onSearchChange={setSearch}
        sortBy={sortBy}
        onSortChange={setSortBy}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        onlyOverdue={onlyOverdue}
        onToggleOverdue={() => {
          setOnlyOverdue((v) => !v);
          if (!onlyOverdue) setOnlyDueToday(false);
        }}
        onlyDueToday={onlyDueToday}
        onToggleDueToday={() => {
          setOnlyDueToday((v) => !v);
          if (!onlyDueToday) setOnlyOverdue(false);
        }}
        priorityFilter={priorityFilter}
        onPriorityFilterChange={setPriorityFilter}
        subjectFilter={subjectFilter}
        onSubjectFilterChange={setSubjectFilter}
        subjects={subjects}
        hasFilters={hasFilters}
        onClearFilters={clearFilters}
      />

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
          {(['todo', 'doing', 'done'] as const).map((colStatus) => {
            const colTitle = colStatus === 'todo' ? 'To do' : colStatus === 'doing' ? 'Doing' : 'Done';
            const colTasks = filteredTasks.filter((t) => t.status === colStatus);
            return (
              <Card key={colStatus} variant="filled" style={{ padding: 14 }}>
                <div className="sf-stack" style={{ gap: 10 }}>
                  <div className="sf-row" style={{ justifyContent: 'space-between' }}>
                    <h3 className="t-title-medium">
                      {colTitle} ({colTasks.length})
                    </h3>
                    <button
                      type="button"
                      className="sf-icon-btn"
                      style={{ width: 34, height: 34 }}
                      aria-label={`Add task in ${colTitle}`}
                      onClick={() => openNewDialog(colStatus)}
                    >
                      <Icon name="add" size={20} />
                    </button>
                  </div>
                  {colTasks.length === 0 ? (
                    <div
                      className="t-body-small"
                      style={{ padding: '16px 8px', textAlign: 'center', color: 'var(--md-sys-color-on-surface-variant)' }}
                    >
                      No tasks in {colTitle}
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

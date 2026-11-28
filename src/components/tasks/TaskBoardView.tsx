import type { Subject, Task } from '../../types';
import { Card } from '../ui/Card';
import { Icon } from '../ui/Icon';
import { TaskCardItem } from './TaskCardItem';

interface TaskBoardViewProps {
  tasks: Task[];
  subMap: Map<string, Subject>;
  onAddInColumn: (status: Task['status']) => void;
  onToggleDone: (task: Task) => void;
  onStatusChange: (task: Task, status: Task['status']) => void;
  onToggleSubtask: (task: Task, subtaskId: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskBoardView({
  tasks,
  subMap,
  onAddInColumn,
  onToggleDone,
  onStatusChange,
  onToggleSubtask,
  onEdit,
  onDelete,
}: TaskBoardViewProps) {
  return (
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
        const colTasks = tasks.filter((t) => t.status === colStatus);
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
                  onClick={() => onAddInColumn(colStatus)}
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
                  No tasks in {colTitle}
                </div>
              ) : (
                colTasks.map((task) => (
                  <TaskCardItem
                    key={task.id}
                    task={task}
                    subject={task.subjectId ? subMap.get(task.subjectId) : undefined}
                    showMoveButtons
                    onToggleDone={onToggleDone}
                    onStatusChange={onStatusChange}
                    onToggleSubtask={onToggleSubtask}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                ))
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}

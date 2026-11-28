import React, { useEffect, useMemo, useState } from 'react';
import { MAX_NOTE_LEN, MAX_TITLE_LEN } from '../../lib/schemas';
import { useStore } from '../../store/useStore';
import type { Subtask, Task } from '../../types';
import { Button } from '../ui/Button';
import { FormDialog } from '../ui/FormDialog';
import { SubtaskEditor } from './SubtaskEditor';

interface TaskFormDialogProps {
  open: boolean;
  initial?: Task | null;
  defaultStatus?: Task['status'];
  onClose: () => void;
  onSave: (data: Omit<Task, 'id' | 'createdAt'>) => void;
}

export function TaskFormDialog({
  open,
  initial,
  defaultStatus = 'todo',
  onClose,
  onSave,
}: TaskFormDialogProps) {
  const subjects = useStore((s) => s.subjects);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [priority, setPriority] = useState<Task['priority']>('medium');
  const [due, setDue] = useState('');
  const [status, setStatus] = useState<Task['status']>(defaultStatus);
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setTitle(initial.title);
      setNotes(initial.notes ?? '');
      setSubjectId(initial.subjectId ?? '');
      setPriority(initial.priority);
      setDue(initial.due ?? '');
      setStatus(initial.status);
      setSubtasks(initial.subtasks.map((st) => ({ ...st })));
    } else {
      setTitle('');
      setNotes('');
      setSubjectId('');
      setPriority('medium');
      setDue('');
      setStatus(defaultStatus);
      setSubtasks([]);
    }
  }, [open, initial, defaultStatus]);

  const trimmedTitle = title.trim();
  const isValid =
    trimmedTitle.length > 0 &&
    trimmedTitle.length <= MAX_TITLE_LEN &&
    notes.length <= MAX_NOTE_LEN;

  const dirty = useMemo(() => {
    if (!open) return false;
    if (!initial) return trimmedTitle.length > 0 || notes.length > 0 || subtasks.length > 0;
    return (
      trimmedTitle !== initial.title ||
      notes !== (initial.notes ?? '') ||
      (subjectId || undefined) !== initial.subjectId ||
      priority !== initial.priority ||
      (due || undefined) !== initial.due ||
      status !== initial.status ||
      JSON.stringify(subtasks) !== JSON.stringify(initial.subtasks)
    );
  }, [open, initial, trimmedTitle, notes, subjectId, priority, due, status, subtasks]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    onSave({
      title: trimmedTitle,
      notes: notes.trim() || undefined,
      subjectId: subjectId || undefined,
      priority,
      due: due || undefined,
      status,
      subtasks,
      completedAt:
        status === 'done'
          ? initial?.completedAt ?? new Date().toISOString()
          : undefined,
    });
    onClose();
  };

  const subjectName = subjects.find((s) => s.id === subjectId)?.name;

  return (
    <FormDialog
      open={open}
      title={initial ? 'Edit task' : 'New task'}
      dirty={dirty}
      onClose={onClose}
      onSubmit={handleSubmit}
      footer={
        <>
          <Button variant="text" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!isValid} icon="save">
            {initial ? 'Save changes' : 'Create task'}
          </Button>
        </>
      }
    >
      <div className="m3-field">
        <label htmlFor="task-title" className="m3-field-label">
          Title
        </label>
        <input
          id="task-title"
          type="text"
          className="m3-input"
          maxLength={MAX_TITLE_LEN}
          placeholder="e.g., Implement Dijkstra lab"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          autoFocus
        />
      </div>

      <div className="sf-grid-2">
        <div className="m3-field">
          <label htmlFor="task-sub" className="m3-field-label">
            Subject (optional)
          </label>
          <select
            id="task-sub"
            className="m3-select"
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
          >
            <option value="">No subject</option>
            {initial?.subjectId && !subjects.some((s) => s.id === initial.subjectId) && (
              <option value={initial.subjectId}>Deleted subject</option>
            )}
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="m3-field">
          <label htmlFor="task-due" className="m3-field-label">
            Due date (optional)
          </label>
          <input
            id="task-due"
            type="date"
            className="m3-input"
            value={due}
            onChange={(e) => setDue(e.target.value)}
          />
        </div>
      </div>

      <div className="sf-grid-2">
        <div className="m3-field">
          <span className="m3-field-label">Priority</span>
          <div className="m3-segmented" style={{ width: '100%' }}>
            {(['low', 'medium', 'high'] as const).map((p) => (
              <button
                key={p}
                type="button"
                className={`m3-segmented-btn ${priority === p ? 'selected' : ''}`}
                style={{ flex: 1, textTransform: 'capitalize' }}
                onClick={() => setPriority(p)}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="m3-field">
          <span className="m3-field-label">Status</span>
          <div className="m3-segmented" style={{ width: '100%' }}>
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
                className={`m3-segmented-btn ${status === st.id ? 'selected' : ''}`}
                style={{ flex: 1 }}
                onClick={() => setStatus(st.id)}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="m3-field">
        <label htmlFor="task-notes" className="m3-field-label">
          Notes (optional)
        </label>
        <textarea
          id="task-notes"
          className="m3-textarea"
          maxLength={MAX_NOTE_LEN}
          placeholder="Details, links, acceptance notes..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <SubtaskEditor
        taskTitle={title}
        taskNotes={notes}
        subjectName={subjectName}
        subtasks={subtasks}
        onChange={setSubtasks}
      />
    </FormDialog>
  );
}

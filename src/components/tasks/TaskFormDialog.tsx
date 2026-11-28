import React, { useEffect, useMemo, useRef, useState } from 'react';
import { z } from 'zod';
import { generate } from '../../lib/ai';
import { createId } from '../../lib/id';
import { MAX_NOTE_LEN, MAX_TITLE_LEN } from '../../lib/schemas';
import { useStore } from '../../store/useStore';
import type { Subtask, Task } from '../../types';
import { AIActionControl } from '../ai/AIActionControl';
import { AIPreviewDialog, type PreviewCandidate } from '../ui/AIPreviewDialog';
import { Button } from '../ui/Button';
import { FormDialog } from '../ui/FormDialog';
import { Icon } from '../ui/Icon';

const BreakdownSchema = z.object({
  subtasks: z.array(z.string().trim().min(1).max(200)).min(1).max(10),
});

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
  const [subjectId, setSubjectId] = useState<string>('');
  const [priority, setPriority] = useState<Task['priority']>('medium');
  const [due, setDue] = useState('');
  const [status, setStatus] = useState<Task['status']>(defaultStatus);
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [newSubtask, setNewSubtask] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiCandidates, setAiCandidates] = useState<PreviewCandidate[]>([]);
  const [aiSelected, setAiSelected] = useState<Set<string>>(new Set());
  const [aiPreviewOpen, setAiPreviewOpen] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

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
    setNewSubtask('');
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

  const handleAddSubtask = () => {
    const t = newSubtask.trim();
    if (!t || t.length > MAX_TITLE_LEN) return;
    setSubtasks((prev) => [...prev, { id: createId('subt'), title: t, done: false }]);
    setNewSubtask('');
  };

  const handleBreakdownAI = async () => {
    if (!trimmedTitle) {
      setAiError('Enter a task title first.');
      return;
    }
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setAiLoading(true);
    setAiError(null);
    try {
      const subName = subjects.find((s) => s.id === subjectId)?.name;
      const res = await generate({
        system:
          'Break the student assignment into 3-8 actionable concrete subtasks.',
        prompt: JSON.stringify({
          title: trimmedTitle,
          subject: subName ?? null,
          notes: notes.trim().slice(0, 500) || null,
        }),
        schema: BreakdownSchema,
        signal: ctrl.signal,
      });
      const items = res.subtasks.map((st) => ({
        id: createId('aist'),
        label: st,
      }));
      setAiCandidates(items);
      setAiSelected(new Set(items.map((i) => i.id)));
      setAiPreviewOpen(true);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Failed to break down task.');
    } finally {
      setAiLoading(false);
      abortRef.current = null;
    }
  };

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

  return (
    <>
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

      <div className="m3-field">
        <div className="sf-row" style={{ justifyContent: 'space-between' }}>
          <span className="m3-field-label">Subtasks ({subtasks.length})</span>
          <AIActionControl
            label="Break down task"
            loading={aiLoading}
            error={aiError}
            disabled={!trimmedTitle}
            onRun={handleBreakdownAI}
            onCancel={() => abortRef.current?.abort()}
            onClearError={() => setAiError(null)}
          />
        </div>
        <div className="sf-row" style={{ flexWrap: 'nowrap' }}>
          <input
            type="text"
            className="m3-input"
            maxLength={MAX_TITLE_LEN}
            placeholder="Add subtask..."
            value={newSubtask}
            onChange={(e) => setNewSubtask(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddSubtask();
              }
            }}
          />
          <Button variant="tonal" icon="add" onClick={handleAddSubtask}>
            Add
          </Button>
        </div>

        {subtasks.length > 0 && (
          <div className="sf-stack" style={{ gap: 6, marginTop: 6 }}>
            {subtasks.map((st) => (
              <div
                key={st.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 10px',
                  borderRadius: 'var(--md-sys-shape-corner-small)',
                  backgroundColor: 'var(--md-sys-color-surface)',
                  border: '1px solid var(--md-sys-color-outline-variant)',
                }}
              >
                <input
                  type="checkbox"
                  checked={st.done}
                  aria-label={`Toggle ${st.title}`}
                  onChange={() =>
                    setSubtasks((prev) =>
                      prev.map((item) =>
                        item.id === st.id ? { ...item, done: !item.done } : item,
                      ),
                    )
                  }
                  style={{ width: 18, height: 18, accentColor: 'var(--md-sys-color-primary)' }}
                />
                <span
                  className="t-body-medium"
                  style={{
                    flex: 1,
                    minWidth: 0,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    textDecoration: st.done ? 'line-through' : 'none',
                  }}
                >
                  {st.title}
                </span>
                <button
                  type="button"
                  className="sf-icon-btn"
                  style={{ width: 32, height: 32, color: 'var(--md-sys-color-error)' }}
                  onClick={() =>
                    setSubtasks((prev) => prev.filter((item) => item.id !== st.id))
                  }
                  aria-label={`Delete subtask ${st.title}`}
                >
                  <Icon name="delete" size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </FormDialog>

    <AIPreviewDialog
      open={aiPreviewOpen}
      title="Suggested subtasks"
      subtitle="Tick the steps you want to add to this task."
      items={aiCandidates}
      selectedIds={aiSelected}
      onToggle={(id) =>
        setAiSelected((prev) => {
          const next = new Set(prev);
          if (next.has(id)) next.delete(id);
          else next.add(id);
          return next;
        })
      }
      onClose={() => setAiPreviewOpen(false)}
      onConfirm={() => {
        const picked = aiCandidates
          .filter((c) => aiSelected.has(c.id))
          .map((c) => ({ id: createId('subt'), title: c.label, done: false }));
        setSubtasks((prev) => [...prev, ...picked]);
      }}
    />
  </>
  );
}

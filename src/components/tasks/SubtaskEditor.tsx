import { useRef, useState } from 'react';
import { z } from 'zod';
import { generate } from '../../lib/ai';
import { createId } from '../../lib/id';
import { MAX_TITLE_LEN } from '../../lib/schemas';
import type { Subtask } from '../../types';
import { AIActionControl } from '../ai/AIActionControl';
import { AIPreviewDialog, type PreviewCandidate } from '../ui/AIPreviewDialog';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';

const BreakdownSchema = z.object({
  subtasks: z.array(z.string().trim().min(1).max(200)).min(1).max(10),
});

interface SubtaskEditorProps {
  taskTitle: string;
  taskNotes: string;
  subjectName?: string;
  subtasks: Subtask[];
  onChange: (subtasks: Subtask[]) => void;
}

export function SubtaskEditor({
  taskTitle,
  taskNotes,
  subjectName,
  subtasks,
  onChange,
}: SubtaskEditorProps) {
  const [newSubtask, setNewSubtask] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiCandidates, setAiCandidates] = useState<PreviewCandidate[]>([]);
  const [aiSelected, setAiSelected] = useState<Set<string>>(new Set());
  const [aiPreviewOpen, setAiPreviewOpen] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const handleAddSubtask = () => {
    const t = newSubtask.trim();
    if (!t || t.length > MAX_TITLE_LEN) return;
    onChange([...subtasks, { id: createId('subt'), title: t, done: false }]);
    setNewSubtask('');
  };

  const handleBreakdownAI = async () => {
    if (!taskTitle.trim()) {
      setAiError('Enter a task title first.');
      return;
    }
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await generate({
        system: 'Break the student assignment into 3-8 actionable concrete subtasks.',
        prompt: JSON.stringify({
          title: taskTitle.trim(),
          subject: subjectName ?? null,
          notes: taskNotes.trim().slice(0, 500) || null,
        }),
        schema: BreakdownSchema,
        signal: ctrl.signal,
      });
      const items = res.subtasks.map((st) => ({ id: createId('aist'), label: st }));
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

  return (
    <>
      <div className="m3-field">
        <div className="sf-row" style={{ justifyContent: 'space-between' }}>
          <span className="m3-field-label">Subtasks ({subtasks.length})</span>
          <AIActionControl
            label="Break down task"
            loading={aiLoading}
            error={aiError}
            disabled={!taskTitle.trim()}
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
                    onChange(
                      subtasks.map((item) =>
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
                  onClick={() => onChange(subtasks.filter((item) => item.id !== st.id))}
                  aria-label={`Delete subtask ${st.title}`}
                >
                  <Icon name="delete" size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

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
          onChange([...subtasks, ...picked]);
        }}
      />
    </>
  );
}

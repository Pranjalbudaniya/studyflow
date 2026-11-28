import React, { useEffect, useMemo, useRef, useState } from 'react';
import { z } from 'zod';
import { generate } from '../../lib/ai';
import { createId } from '../../lib/id';
import { MAX_TITLE_LEN } from '../../lib/schemas';
import { harmonizeSubjectColor, isValidHexColor } from '../../theme/m3';
import { useTheme } from '../../theme/ThemeProvider';
import type { Subject, Topic } from '../../types';
import { AIActionControl } from '../ai/AIActionControl';
import { AIPreviewDialog, type PreviewCandidate } from '../ui/AIPreviewDialog';
import { Button } from '../ui/Button';
import { FormDialog } from '../ui/FormDialog';
import { Icon } from '../ui/Icon';

const TopicsResponseSchema = z.object({
  topics: z.array(z.string().trim().min(1).max(200)).min(1).max(15),
});

export const SUBJECT_COLORS = [
  '#4F46E5',
  '#0D9488',
  '#D97706',
  '#DB2777',
  '#16A34A',
  '#0284C7',
  '#7C3AED',
  '#DC2626',
  '#EA580C',
  '#059669',
];

export const SUBJECT_ICONS = [
  'code',
  'functions',
  'science',
  'memory',
  'edit_note',
  'book_2',
  'calculate',
  'biotech',
  'psychology',
  'storage',
  'lan',
  'security',
  'analytics',
  'history_edu',
  'translate',
  'architecture',
  'public',
  'balance',
  'palette',
  'music_note',
  'medical_services',
  'Terminal',
  'eco',
  'rocket_launch',
].map((name) => name.toLowerCase());

interface SubjectFormDialogProps {
  open: boolean;
  initial?: Subject | null;
  existingNames: string[];
  onClose: () => void;
  onSave: (data: Omit<Subject, 'id'>) => void;
}

export function SubjectFormDialog({
  open,
  initial,
  existingNames,
  onClose,
  onSave,
}: SubjectFormDialogProps) {
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [color, setColor] = useState(SUBJECT_COLORS[0]);
  const [icon, setIcon] = useState('book_2');
  const [weeklyGoalHours, setWeeklyGoalHours] = useState(5);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [syllabusHint, setSyllabusHint] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiCandidates, setAiCandidates] = useState<PreviewCandidate[]>([]);
  const [aiSelected, setAiSelected] = useState<Set<string>>(new Set());
  const [aiPreviewOpen, setAiPreviewOpen] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setName(initial.name);
      setColor(initial.color);
      setIcon(initial.icon);
      setWeeklyGoalHours(Number((initial.weeklyGoalMin / 60).toFixed(1)));
      setTopics(initial.topics.map((t) => ({ ...t })));
    } else {
      setName('');
      setColor(SUBJECT_COLORS[0]);
      setIcon('book_2');
      setWeeklyGoalHours(5);
      setTopics([]);
    }
    setNewTopicTitle('');
  }, [open, initial]);

  const trimmedName = name.trim();
  const duplicateWarning = useMemo(() => {
    if (!trimmedName) return false;
    const lower = trimmedName.toLowerCase();
    return existingNames.some(
      (n) =>
        n.toLowerCase() === lower &&
        (!initial || initial.name.toLowerCase() !== lower),
    );
  }, [trimmedName, existingNames, initial]);

  const dirty = useMemo(() => {
    if (!open) return false;
    if (!initial) {
      return trimmedName.length > 0 || topics.length > 0;
    }
    return (
      trimmedName !== initial.name ||
      color !== initial.color ||
      icon !== initial.icon ||
      Math.round(weeklyGoalHours * 60) !== initial.weeklyGoalMin ||
      JSON.stringify(topics) !== JSON.stringify(initial.topics)
    );
  }, [open, initial, trimmedName, color, icon, weeklyGoalHours, topics]);

  const isValid = trimmedName.length > 0 && trimmedName.length <= MAX_TITLE_LEN && isValidHexColor(color);

  const handleAddTopic = () => {
    const title = newTopicTitle.trim();
    if (!title || title.length > MAX_TITLE_LEN) return;
    setTopics((prev) => [...prev, { id: createId('top'), title, done: false }]);
    setNewTopicTitle('');
  };

  const handleGenerateTopics = async () => {
    if (!trimmedName) {
      setAiError('Enter a subject name first.');
      return;
    }
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await generate({
        system:
          'Generate 5-10 concise syllabus topic titles for this student course.',
        prompt: JSON.stringify({
          subject: trimmedName,
          syllabusText: syllabusHint.trim().slice(0, 1200) || null,
          existingTopics: topics.map((t) => t.title).slice(0, 15),
        }),
        schema: TopicsResponseSchema,
        signal: ctrl.signal,
      });
      const items = res.topics.map((t) => ({
        id: createId('ait'),
        label: t,
      }));
      setAiCandidates(items);
      setAiSelected(new Set(items.map((i) => i.id)));
      setAiPreviewOpen(true);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Failed to generate topics.');
    } finally {
      setAiLoading(false);
      abortRef.current = null;
    }
  };

  const moveTopic = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= topics.length) return;
    setTopics((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    onSave({
      name: trimmedName,
      color,
      icon,
      weeklyGoalMin: Math.round(weeklyGoalHours * 60),
      topics,
    });
    onClose();
  };

  const previewColor = harmonizeSubjectColor(color, colors.primary);

  return (
    <>
    <FormDialog
      open={open}
      title={initial ? 'Edit subject' : 'Add subject'}
      dirty={dirty}
      onClose={onClose}
      onSubmit={handleSubmit}
      footer={
        <>
          <Button variant="text" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!isValid} icon="save">
            {initial ? 'Save changes' : 'Create subject'}
          </Button>
        </>
      }
    >
      <div className="m3-field">
        <label htmlFor="sub-name" className="m3-field-label">
          Subject name
        </label>
        <input
          id="sub-name"
          type="text"
          className="m3-input"
          value={name}
          maxLength={MAX_TITLE_LEN}
          placeholder="e.g., Linear Algebra"
          onChange={(e) => setName(e.target.value)}
          required
          autoFocus
        />
        {trimmedName.length === 0 && name.length > 0 && (
          <span className="m3-field-error">Subject name cannot be blank.</span>
        )}
        {duplicateWarning && (
          <span className="t-body-small" style={{ color: 'var(--md-sys-color-tertiary)' }}>
            Note: Another subject already uses this name.
          </span>
        )}
      </div>

      <div className="m3-field">
        <span className="m3-field-label">Color (harmonized with theme)</span>
        <div className="sf-row" style={{ gap: 8 }}>
          {SUBJECT_COLORS.map((hex) => {
            const harmonized = harmonizeSubjectColor(hex, colors.primary);
            const selected = color.toUpperCase() === hex.toUpperCase();
            return (
              <button
                key={hex}
                type="button"
                aria-label={`Select color ${hex}`}
                onClick={() => setColor(hex)}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  backgroundColor: harmonized,
                  border: selected
                    ? '3px solid var(--md-sys-color-on-surface)'
                    : '2px solid transparent',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                }}
              >
                {selected && <Icon name="check" size={16} />}
              </button>
            );
          })}
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              cursor: 'pointer',
            }}
            className="t-label-medium"
          >
            <input
              type="color"
              value={color}
              aria-label="Custom subject color"
              onChange={(e) => setColor(e.target.value)}
              style={{ width: 34, height: 34, border: 'none', background: 'none', padding: 0 }}
            />
            Custom
          </label>
        </div>
      </div>

      <div className="m3-field">
        <span className="m3-field-label">Icon</span>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(42px, 1fr))',
            gap: 6,
          }}
        >
          {SUBJECT_ICONS.map((ic) => {
            const selected = icon === ic;
            return (
              <button
                key={ic}
                type="button"
                onClick={() => setIcon(ic)}
                aria-label={`Icon ${ic}`}
                className="m3-interactive"
                style={{
                  height: 42,
                  borderRadius: 'var(--md-sys-shape-corner-small)',
                  border: selected
                    ? `2px solid ${previewColor}`
                    : '1px solid var(--md-sys-color-outline-variant)',
                  backgroundColor: selected
                    ? `color-mix(in srgb, ${previewColor} 18%, transparent)`
                    : 'var(--md-sys-color-surface)',
                  color: selected ? previewColor : 'var(--md-sys-color-on-surface-variant)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <Icon name={ic} size={20} />
              </button>
            );
          })}
        </div>
      </div>

      <div className="m3-field">
        <div className="sf-row" style={{ justifyContent: 'space-between' }}>
          <label htmlFor="sub-goal" className="m3-field-label">
            Weekly study goal
          </label>
          <span className="t-title-small" style={{ color: 'var(--md-sys-color-primary)' }}>
            {weeklyGoalHours}h / week
          </span>
        </div>
        <input
          id="sub-goal"
          type="range"
          min={0}
          max={40}
          step={0.5}
          value={weeklyGoalHours}
          onChange={(e) => setWeeklyGoalHours(Number(e.target.value))}
          style={{ width: '100%', accentColor: 'var(--md-sys-color-primary)' }}
        />
      </div>

      <div className="m3-field">
        <div className="sf-row" style={{ justifyContent: 'space-between' }}>
          <span className="m3-field-label">Syllabus topics ({topics.length})</span>
          <AIActionControl
            label="Generate topics"
            loading={aiLoading}
            error={aiError}
            disabled={!trimmedName}
            onRun={handleGenerateTopics}
            onCancel={() => abortRef.current?.abort()}
            onClearError={() => setAiError(null)}
          />
        </div>
        <textarea
          className="m3-textarea"
          style={{ minHeight: 54 }}
          maxLength={1200}
          placeholder="Optional: paste syllabus notes or textbook outline for AI topic generation..."
          value={syllabusHint}
          onChange={(e) => setSyllabusHint(e.target.value)}
        />
        <div className="sf-row" style={{ flexWrap: 'nowrap' }}>
          <input
            type="text"
            className="m3-input"
            placeholder="Add syllabus topic..."
            value={newTopicTitle}
            maxLength={MAX_TITLE_LEN}
            onChange={(e) => setNewTopicTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddTopic();
              }
            }}
          />
          <Button variant="tonal" onClick={handleAddTopic} icon="add">
            Add
          </Button>
        </div>

        {topics.length > 0 && (
          <div className="sf-stack" style={{ gap: 6, marginTop: 6 }}>
            {topics.map((topic, idx) => (
              <div
                key={topic.id}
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
                  checked={topic.done}
                  aria-label={`Mark ${topic.title} completed`}
                  onChange={() =>
                    setTopics((prev) =>
                      prev.map((t) =>
                        t.id === topic.id
                          ? {
                              ...t,
                              done: !t.done,
                              doneAt: !t.done ? new Date().toISOString() : undefined,
                            }
                          : t,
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
                    textDecoration: topic.done ? 'line-through' : 'none',
                    color: topic.done
                      ? 'var(--md-sys-color-on-surface-variant)'
                      : 'var(--md-sys-color-on-surface)',
                  }}
                >
                  {topic.title}
                </span>
                <button
                  type="button"
                  className="sf-icon-btn"
                  style={{ width: 32, height: 32 }}
                  disabled={idx === 0}
                  onClick={() => moveTopic(idx, -1)}
                  aria-label="Move topic up"
                >
                  <Icon name="arrow_upward" size={18} />
                </button>
                <button
                  type="button"
                  className="sf-icon-btn"
                  style={{ width: 32, height: 32 }}
                  disabled={idx === topics.length - 1}
                  onClick={() => moveTopic(idx, 1)}
                  aria-label="Move topic down"
                >
                  <Icon name="arrow_downward" size={18} />
                </button>
                <button
                  type="button"
                  className="sf-icon-btn"
                  style={{ width: 32, height: 32, color: 'var(--md-sys-color-error)' }}
                  onClick={() => setTopics((prev) => prev.filter((t) => t.id !== topic.id))}
                  aria-label={`Remove ${topic.title}`}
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
      title="Suggested syllabus topics"
      subtitle="Tick the topics you want to add to this subject."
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
          .map((c) => ({ id: createId('top'), title: c.label, done: false }));
        setTopics((prev) => [...prev, ...picked]);
      }}
    />
  </>
  );
}

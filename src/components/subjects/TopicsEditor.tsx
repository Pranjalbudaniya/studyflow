import { useRef, useState } from 'react';
import { z } from 'zod';
import { generate } from '../../lib/ai';
import { createId } from '../../lib/id';
import { MAX_TITLE_LEN } from '../../lib/schemas';
import type { Topic } from '../../types';
import { AIActionControl } from '../ai/AIActionControl';
import { AIPreviewDialog, type PreviewCandidate } from '../ui/AIPreviewDialog';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';

const TopicsResponseSchema = z.object({
  topics: z.array(z.string().trim().min(1).max(200)).min(1).max(15),
});

interface TopicsEditorProps {
  subjectName: string;
  topics: Topic[];
  onChange: (topics: Topic[]) => void;
}

export function TopicsEditor({
  subjectName,
  topics,
  onChange,
}: TopicsEditorProps) {
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [syllabusHint, setSyllabusHint] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiCandidates, setAiCandidates] = useState<PreviewCandidate[]>([]);
  const [aiSelected, setAiSelected] = useState<Set<string>>(new Set());
  const [aiPreviewOpen, setAiPreviewOpen] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const handleAddTopic = () => {
    const title = newTopicTitle.trim();
    if (!title || title.length > MAX_TITLE_LEN) return;
    onChange([...topics, { id: createId('top'), title, done: false }]);
    setNewTopicTitle('');
  };

  const moveTopic = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= topics.length) return;
    const copy = [...topics];
    const [item] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, item);
    onChange(copy);
  };

  const handleGenerateTopics = async () => {
    if (!subjectName.trim()) {
      setAiError('Enter a subject name first.');
      return;
    }
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await generate({
        system: 'Generate 5-10 concise syllabus topic titles for this student course.',
        prompt: JSON.stringify({
          subject: subjectName.trim(),
          syllabusText: syllabusHint.trim().slice(0, 1200) || null,
          existingTopics: topics.map((t) => t.title).slice(0, 15),
        }),
        schema: TopicsResponseSchema,
        signal: ctrl.signal,
      });
      const items = res.topics.map((t) => ({ id: createId('ait'), label: t }));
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

  return (
    <>
      <div className="m3-field">
        <div className="sf-row" style={{ justifyContent: 'space-between' }}>
          <span className="m3-field-label">Syllabus topics ({topics.length})</span>
          <AIActionControl
            label="Generate topics"
            loading={aiLoading}
            error={aiError}
            disabled={!subjectName.trim()}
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
                    onChange(
                      topics.map((t) =>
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
                  onClick={() => onChange(topics.filter((t) => t.id !== topic.id))}
                  aria-label={`Remove ${topic.title}`}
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
          onChange([...topics, ...picked]);
        }}
      />
    </>
  );
}

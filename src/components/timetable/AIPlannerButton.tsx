import { useRef, useState } from 'react';
import { z } from 'zod';
import { generate } from '../../lib/ai';
import { DAY_NAMES_MON0, minutesToHHMM } from '../../lib/dates';
import { createId } from '../../lib/id';
import { useStore } from '../../store/useStore';
import type { DayIndex, TimetableBlock } from '../../types';
import { AIActionControl } from '../ai/AIActionControl';
import { AIPreviewDialog, type PreviewCandidate } from '../ui/AIPreviewDialog';
import { useSnackbar } from '../ui/Snackbar';

const PlannerResponseSchema = z.object({
  blocks: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(200),
        subjectName: z.string().optional(),
        day: z.number().int().min(0).max(6),
        startMin: z.number().int().min(360).max(1380),
        endMin: z.number().int().min(365).max(1440),
      }),
    )
    .min(1)
    .max(14),
});

interface ProposedBlock {
  id: string;
  block: Omit<TimetableBlock, 'id'>;
  hasConflict: boolean;
}

export function AIPlannerButton() {
  const subjects = useStore((s) => s.subjects);
  const exams = useStore((s) => s.exams);
  const blocks = useStore((s) => s.blocks);
  const addBlocks = useStore((s) => s.addBlocks);
  const { enqueueSnackbar } = useSnackbar();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<ProposedBlock[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [previewOpen, setPreviewOpen] = useState(false);
  const [preferredStart, setPreferredStart] = useState('08:00');
  const [preferredEnd, setPreferredEnd] = useState('21:00');
  const abortRef = useRef<AbortController | null>(null);

  const runPlanner = async () => {
    if (subjects.length === 0) {
      setError('Add at least one subject first so AI can allocate study hours.');
      return;
    }
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setLoading(true);
    setError(null);

    try {
      const compactSubjects = subjects.slice(0, 12).map((s) => ({
        name: s.name,
        weeklyGoalMin: s.weeklyGoalMin,
      }));
      const compactExams = exams.slice(0, 8).map((e) => ({
        title: e.title,
        date: e.date,
        subject: subjects.find((s) => s.id === e.subjectId)?.name ?? null,
      }));
      const compactExisting = blocks.slice(0, 35).map((b) => ({
        day: b.day,
        startMin: b.startMin,
        endMin: b.endMin,
        title: b.title,
      }));

      const res = await generate({
        system:
          'You are an academic study planner. Propose realistic 45-90 minute study blocks (kind=study) that avoid overlapping existing blocks and prioritize subjects with higher weekly goals or upcoming exams. Day 0=Monday..6=Sunday. startMin/endMin are minutes from midnight.',
        prompt: JSON.stringify({
          subjects: compactSubjects,
          upcomingExams: compactExams,
          existingBlocks: compactExisting,
          preferredStudyWindow: `${preferredStart}-${preferredEnd}`,
        }),
        schema: PlannerResponseSchema,
        signal: ctrl.signal,
      });

      const mapped: ProposedBlock[] = res.blocks
        .filter((b) => b.endMin - b.startMin >= 15)
        .map((b) => {
          const day = b.day as DayIndex;
          const matchedSub = b.subjectName
            ? subjects.find(
                (s) => s.name.toLowerCase() === b.subjectName?.trim().toLowerCase(),
              )
            : undefined;
          const hasConflict = blocks.some(
            (ex) =>
              ex.day === day && ex.startMin < b.endMin && ex.endMin > b.startMin,
          );
          return {
            id: createId('aip'),
            block: {
              title: b.title,
              subjectId: matchedSub?.id,
              day,
              startMin: b.startMin,
              endMin: b.endMin,
              kind: 'study',
            },
            hasConflict,
          };
        });

      setCandidates(mapped);
      setSelectedIds(
        new Set(mapped.filter((m) => !m.hasConflict).map((m) => m.id)),
      );
      setPreviewOpen(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate study plan.');
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  };

  const previewItems: PreviewCandidate[] = candidates.map((c) => ({
    id: c.id,
    label: `${c.block.title}`,
    detail: `${DAY_NAMES_MON0[c.block.day]} · ${minutesToHHMM(c.block.startMin)}–${minutesToHHMM(c.block.endMin)}`,
    badge: c.hasConflict ? 'Conflict' : undefined,
    badgeTone: c.hasConflict ? 'warning' : 'neutral',
  }));

  return (
    <>
      <AIActionControl
        label="Plan my week with AI"
        icon="auto_fix_high"
        loading={loading}
        error={error}
        onRun={runPlanner}
        onCancel={() => abortRef.current?.abort()}
        onClearError={() => setError(null)}
      />

      <AIPreviewDialog
        open={previewOpen}
        title="AI Weekly Study Plan"
        subtitle="Select the study blocks you want to add to your timetable. Overlapping slots are flagged."
        items={previewItems}
        selectedIds={selectedIds}
        confirmLabel="Add selected"
        onToggle={(id) =>
          setSelectedIds((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
          })
        }
        onClose={() => setPreviewOpen(false)}
        onConfirm={() => {
          const toAdd = candidates
            .filter((c) => selectedIds.has(c.id))
            .map((c) => c.block);
          if (toAdd.length > 0) {
            addBlocks(toAdd);
            enqueueSnackbar({ message: `Added ${toAdd.length} AI study blocks` });
          }
        }}
      >
        <div className="sf-grid-2">
          <div className="m3-field">
            <label htmlFor="pref-start" className="m3-field-label">
              Preferred start
            </label>
            <input
              id="pref-start"
              type="time"
              className="m3-input"
              value={preferredStart}
              onChange={(e) => setPreferredStart(e.target.value)}
            />
          </div>
          <div className="m3-field">
            <label htmlFor="pref-end" className="m3-field-label">
              Preferred end
            </label>
            <input
              id="pref-end"
              type="time"
              className="m3-input"
              value={preferredEnd}
              onChange={(e) => setPreferredEnd(e.target.value)}
            />
          </div>
        </div>
      </AIPreviewDialog>
    </>
  );
}

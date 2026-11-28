import React, { useEffect, useMemo, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { todayKey, toLocalDateKey } from '../../lib/dates';
import { MAX_NOTE_LEN } from '../../lib/schemas';
import { useStore } from '../../store/useStore';
import type { StudySession } from '../../types';
import { Button } from '../ui/Button';
import { FormDialog } from '../ui/FormDialog';
import { Select } from '../ui/Select';

interface ManualSessionDialogProps {
  open: boolean;
  initial?: StudySession | null;
  onClose: () => void;
  onSave: (data: Omit<StudySession, 'id'>) => void;
}

export function ManualSessionDialog({
  open,
  initial,
  onClose,
  onSave,
}: ManualSessionDialogProps) {
  const subjects = useStore((s) => s.subjects);
  const [subjectId, setSubjectId] = useState('');
  const [date, setDate] = useState(todayKey());
  const [time, setTime] = useState('09:00');
  const [durationMin, setDurationMin] = useState(45);
  const [focusRating, setFocusRating] = useState<number | ''>('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setSubjectId(initial.subjectId);
      setDate(toLocalDateKey(initial.start));
      setTime(format(parseISO(initial.start), 'HH:mm'));
      setDurationMin(initial.durationMin);
      setFocusRating(initial.focusRating ?? '');
      setNote(initial.note ?? '');
    } else {
      setSubjectId(subjects[0]?.id ?? '');
      setDate(todayKey());
      setTime(format(new Date(), 'HH:mm'));
      setDurationMin(45);
      setFocusRating('');
      setNote('');
    }
  }, [open, initial, subjects]);

  const today = todayKey();
  const isFutureDate = date > today;
  const durationInvalid =
    !Number.isFinite(durationMin) || durationMin < 1 || durationMin > 720;

  const dirty = useMemo(() => {
    if (!open) return false;
    if (!initial) return note.trim().length > 0;
    return (
      subjectId !== initial.subjectId ||
      date !== toLocalDateKey(initial.start) ||
      durationMin !== initial.durationMin ||
      note !== (initial.note ?? '')
    );
  }, [open, initial, subjectId, date, durationMin, note]);

  const isValid =
    Boolean(subjectId) &&
    Boolean(date) &&
    !isFutureDate &&
    Boolean(time) &&
    !durationInvalid &&
    note.length <= MAX_NOTE_LEN;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    const localStart = new Date(`${date}T${time}:00`);
    const safeStart = Number.isNaN(localStart.getTime())
      ? new Date().toISOString()
      : localStart.toISOString();

    onSave({
      subjectId,
      start: safeStart,
      durationMin: Math.round(durationMin),
      mode: initial?.mode ?? 'manual',
      focusRating:
        focusRating === ''
          ? undefined
          : (focusRating as 1 | 2 | 3 | 4 | 5),
      note: note.trim() || undefined,
    });
    onClose();
  };

  return (
    <FormDialog
      open={open}
      title={initial ? 'Edit study session' : 'Log study session'}
      dirty={dirty}
      onClose={onClose}
      onSubmit={handleSubmit}
      footer={
        <>
          <Button variant="text" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!isValid} icon="save">
            {initial ? 'Save changes' : 'Log session'}
          </Button>
        </>
      }
    >
      <Select
        id="man-sub"
        label="Subject"
        value={subjectId}
        disabled={subjects.length === 0}
        placeholder="No subjects available"
        options={[
          ...(initial && !subjects.some((s) => s.id === initial.subjectId)
            ? [{ value: initial.subjectId, label: 'Deleted subject' }]
            : []),
          ...subjects.map((s) => ({ value: s.id, label: s.name })),
        ]}
        onChange={setSubjectId}
      />

      <div className="sf-grid-2">
        <div className="m3-field">
          <label htmlFor="man-date" className="m3-field-label">
            Date
          </label>
          <input
            id="man-date"
            type="date"
            className="m3-input"
            max={today}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
          {isFutureDate && (
            <span className="m3-field-error">Future-dated sessions are not allowed.</span>
          )}
        </div>

        <div className="m3-field">
          <label htmlFor="man-time" className="m3-field-label">
            Start time
          </label>
          <input
            id="man-time"
            type="time"
            className="m3-input"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="sf-grid-2">
        <div className="m3-field">
          <label htmlFor="man-dur" className="m3-field-label">
            Duration (minutes, 1–720)
          </label>
          <input
            id="man-dur"
            type="number"
            className="m3-input"
            min={1}
            max={720}
            value={durationMin}
            onChange={(e) => setDurationMin(Number(e.target.value))}
            required
          />
          {durationInvalid && (
            <span className="m3-field-error">Enter a duration between 1 and 720 minutes.</span>
          )}
        </div>

        <Select
          id="man-rate"
          label="Focus rating (optional)"
          value={focusRating === '' ? '' : String(focusRating)}
          options={[
            { value: '', label: 'Not rated' },
            { value: '5', label: '5 — Deep flow' },
            { value: '4', label: '4 — Strong focus' },
            { value: '3', label: '3 — Steady' },
            { value: '2', label: '2 — Distracted' },
            { value: '1', label: '1 — Scattered' },
          ]}
          onChange={(val) => setFocusRating(val === '' ? '' : Number(val))}
        />
      </div>

      <div className="m3-field">
        <label htmlFor="man-note" className="m3-field-label">
          Note (optional)
        </label>
        <textarea
          id="man-note"
          className="m3-textarea"
          maxLength={MAX_NOTE_LEN}
          placeholder="What did you cover?"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>
    </FormDialog>
  );
}

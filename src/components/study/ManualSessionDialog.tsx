import React, { useEffect, useMemo, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { todayKey, toLocalDateKey } from '../../lib/dates';
import { MAX_NOTE_LEN } from '../../lib/schemas';
import { useStore } from '../../store/useStore';
import type { StudySession } from '../../types';
import { Button } from '../ui/Button';
import { FormDialog } from '../ui/FormDialog';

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
      <div className="m3-field">
        <label htmlFor="man-sub" className="m3-field-label">
          Subject
        </label>
        <select
          id="man-sub"
          className="m3-select"
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value)}
          required
        >
          {subjects.length === 0 && <option value="">No subjects available</option>}
          {initial && !subjects.some((s) => s.id === initial.subjectId) && (
            <option value={initial.subjectId}>Deleted subject</option>
          )}
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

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

        <div className="m3-field">
          <label htmlFor="man-rate" className="m3-field-label">
            Focus rating (optional)
          </label>
          <select
            id="man-rate"
            className="m3-select"
            value={focusRating}
            onChange={(e) =>
              setFocusRating(e.target.value === '' ? '' : Number(e.target.value))
            }
          >
            <option value="">Not rated</option>
            <option value="5">5 — Deep flow</option>
            <option value="4">4 — Strong focus</option>
            <option value="3">3 — Steady</option>
            <option value="2">2 — Distracted</option>
            <option value="1">1 — Scattered</option>
          </select>
        </div>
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

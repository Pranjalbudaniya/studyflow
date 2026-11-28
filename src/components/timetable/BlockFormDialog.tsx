import React, { useEffect, useMemo, useState } from 'react';
import {
  DAY_NAMES_MON0,
  getOrderedDayIndices,
  hhmmToMinutes,
  minutesToHHMM,
} from '../../lib/dates';
import { MAX_TITLE_LEN } from '../../lib/schemas';
import { useStore } from '../../store/useStore';
import type { DayIndex, TimetableBlock } from '../../types';
import { Button } from '../ui/Button';
import { FormDialog } from '../ui/FormDialog';
import { Icon } from '../ui/Icon';

interface BlockFormDialogProps {
  open: boolean;
  initial?: TimetableBlock | null;
  prefillDay?: DayIndex;
  prefillStartMin?: number;
  existingBlocks: TimetableBlock[];
  onClose: () => void;
  onSaveSingle: (id: string | null, data: Omit<TimetableBlock, 'id'>) => void;
  onSaveMultiple: (items: Array<Omit<TimetableBlock, 'id'>>) => void;
  onDelete?: (id: string) => void;
}

export function BlockFormDialog({
  open,
  initial,
  prefillDay = 0,
  prefillStartMin = 540,
  existingBlocks,
  onClose,
  onSaveSingle,
  onSaveMultiple,
  onDelete,
}: BlockFormDialogProps) {
  const subjects = useStore((s) => s.subjects);
  const weekStartsOn = useStore((s) => s.settings.weekStartsOn);

  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [kind, setKind] = useState<TimetableBlock['kind']>('study');
  const [days, setDays] = useState<DayIndex[]>([prefillDay]);
  const [startStr, setStartStr] = useState('09:00');
  const [endStr, setEndStr] = useState('10:00');
  const [location, setLocation] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setTitle(initial.title);
      setSubjectId(initial.subjectId ?? '');
      setKind(initial.kind);
      setDays([initial.day]);
      setStartStr(minutesToHHMM(initial.startMin));
      setEndStr(minutesToHHMM(initial.endMin));
      setLocation(initial.location ?? '');
    } else {
      setTitle('');
      setSubjectId('');
      setKind('study');
      setDays([prefillDay]);
      const clampedStart = Math.max(0, Math.min(1380, prefillStartMin));
      setStartStr(minutesToHHMM(clampedStart));
      setEndStr(minutesToHHMM(Math.min(1440, clampedStart + 60)));
      setLocation('');
    }
  }, [open, initial, prefillDay, prefillStartMin]);

  const startMin = hhmmToMinutes(startStr);
  const endMin = hhmmToMinutes(endStr);
  const crossesMidnight =
    startMin !== null && endMin !== null && endMin < startMin && endMin > 0;
  const tooShort =
    startMin !== null && endMin !== null && endMin >= startMin && endMin - startMin < 5;

  const overlappingBlocks = useMemo(() => {
    if (startMin === null || endMin === null || endMin <= startMin) return [];
    return existingBlocks.filter((b) => {
      if (initial && b.id === initial.id) return false;
      if (!days.includes(b.day)) return false;
      return b.startMin < endMin && b.endMin > startMin;
    });
  }, [existingBlocks, initial, days, startMin, endMin]);

  const trimmedTitle = title.trim();
  const isValidNormal =
    trimmedTitle.length > 0 &&
    trimmedTitle.length <= MAX_TITLE_LEN &&
    days.length > 0 &&
    startMin !== null &&
    endMin !== null &&
    endMin - startMin >= 5;

  const canSplitMidnight =
    Boolean(trimmedTitle) &&
    days.length > 0 &&
    crossesMidnight &&
    startMin !== null &&
    endMin !== null &&
    1440 - startMin >= 5 &&
    endMin >= 5;

  const orderedDays = getOrderedDayIndices(weekStartsOn);

  const toggleDay = (day: DayIndex) => {
    if (initial) {
      setDays([day]);
      return;
    }
    setDays((prev) =>
      prev.includes(day)
        ? prev.length > 1
          ? prev.filter((d) => d !== day)
          : prev
        : [...prev, day],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidNormal || startMin === null || endMin === null) return;
    if (initial) {
      onSaveSingle(initial.id, {
        title: trimmedTitle,
        subjectId: subjectId || undefined,
        day: days[0],
        startMin,
        endMin,
        kind,
        location: location.trim() || undefined,
      });
    } else if (days.length === 1) {
      onSaveSingle(null, {
        title: trimmedTitle,
        subjectId: subjectId || undefined,
        day: days[0],
        startMin,
        endMin,
        kind,
        location: location.trim() || undefined,
      });
    } else {
      onSaveMultiple(
        days.map((d) => ({
          title: trimmedTitle,
          subjectId: subjectId || undefined,
          day: d,
          startMin,
          endMin,
          kind,
          location: location.trim() || undefined,
        })),
      );
    }
    onClose();
  };

  const handleSplitMidnight = () => {
    if (!canSplitMidnight || startMin === null || endMin === null) return;
    const items: Array<Omit<TimetableBlock, 'id'>> = [];
    for (const d of days) {
      const nextDay = ((d + 1) % 7) as DayIndex;
      items.push({
        title: trimmedTitle,
        subjectId: subjectId || undefined,
        day: d,
        startMin,
        endMin: 1440,
        kind,
        location: location.trim() || undefined,
      });
      items.push({
        title: trimmedTitle,
        subjectId: subjectId || undefined,
        day: nextDay,
        startMin: 0,
        endMin,
        kind,
        location: location.trim() || undefined,
      });
    }
    if (initial) onDelete?.(initial.id);
    onSaveMultiple(items);
    onClose();
  };

  return (
    <FormDialog
      open={open}
      title={initial ? 'Edit block' : 'Add timetable block'}
      onClose={onClose}
      onSubmit={handleSubmit}
      footer={
        <>
          {initial && onDelete && (
            <Button
              variant="text"
              style={{ color: 'var(--md-sys-color-error)', marginRight: 'auto' }}
              icon="delete"
              onClick={() => {
                onDelete(initial.id);
                onClose();
              }}
            >
              Delete
            </Button>
          )}
          <Button variant="text" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!isValidNormal} icon="save">
            {initial ? 'Save block' : days.length > 1 ? `Add ${days.length} blocks` : 'Add block'}
          </Button>
        </>
      }
    >
      <div className="m3-field">
        <label htmlFor="blk-title" className="m3-field-label">
          Title
        </label>
        <input
          id="blk-title"
          type="text"
          className="m3-input"
          maxLength={MAX_TITLE_LEN}
          placeholder="e.g., Algorithms Lecture"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          autoFocus
        />
      </div>

      <div className="sf-grid-2">
        <div className="m3-field">
          <label htmlFor="blk-kind" className="m3-field-label">
            Kind
          </label>
          <select
            id="blk-kind"
            className="m3-select"
            value={kind}
            onChange={(e) => setKind(e.target.value as TimetableBlock['kind'])}
          >
            <option value="class">Class</option>
            <option value="study">Study</option>
            <option value="break">Break</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div className="m3-field">
          <label htmlFor="blk-sub" className="m3-field-label">
            Subject (optional)
          </label>
          <select
            id="blk-sub"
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
      </div>

      <div className="m3-field">
        <span className="m3-field-label">
          {initial ? 'Day' : 'Day(s) — select multiple to repeat'}
        </span>
        <div className="sf-row" style={{ gap: 6 }}>
          {orderedDays.map((d) => (
            <button
              key={d}
              type="button"
              className={`m3-chip ${days.includes(d) ? 'selected' : ''}`}
              onClick={() => toggleDay(d)}
            >
              {DAY_NAMES_MON0[d]}
            </button>
          ))}
        </div>
      </div>

      <div className="sf-grid-2">
        <div className="m3-field">
          <label htmlFor="blk-start" className="m3-field-label">
            Start time
          </label>
          <input
            id="blk-start"
            type="time"
            className="m3-input"
            value={startStr}
            onChange={(e) => setStartStr(e.target.value)}
            required
          />
        </div>

        <div className="m3-field">
          <label htmlFor="blk-end" className="m3-field-label">
            End time
          </label>
          <input
            id="blk-end"
            type="time"
            className="m3-input"
            value={endStr}
            onChange={(e) => setEndStr(e.target.value)}
            required
          />
        </div>
      </div>

      {tooShort && (
        <span className="m3-field-error">
          Block must be at least 5 minutes long (end time after start time).
        </span>
      )}

      {crossesMidnight && (
        <div
          style={{
            padding: '10px 12px',
            borderRadius: 'var(--md-sys-shape-corner-medium)',
            backgroundColor: 'var(--md-sys-color-tertiary-container)',
            color: 'var(--md-sys-color-on-tertiary-container)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <span className="t-body-small">
            Blocks cannot cross midnight ({startStr}–{endStr}). Split into end-of-day and next morning?
          </span>
          {canSplitMidnight && (
            <div>
              <Button size="sm" variant="filled" onClick={handleSplitMidnight}>
                Split across midnight
              </Button>
            </div>
          )}
        </div>
      )}

      {overlappingBlocks.length > 0 && (
        <div
          role="status"
          style={{
            padding: '10px 12px',
            borderRadius: 'var(--md-sys-shape-corner-medium)',
            backgroundColor: 'var(--md-sys-color-error-container)',
            color: 'var(--md-sys-color-on-error-container)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <Icon name="warning" size={18} />
          <span className="t-body-small">
            Overlaps with {overlappingBlocks.map((b) => `"${b.title}" (${DAY_NAMES_MON0[b.day]} ${minutesToHHMM(b.startMin)}–${minutesToHHMM(b.endMin)})`).join(', ')}. You can still save anyway.
          </span>
        </div>
      )}

      <div className="m3-field">
        <label htmlFor="blk-loc" className="m3-field-label">
          Location (optional)
        </label>
        <input
          id="blk-loc"
          type="text"
          className="m3-input"
          maxLength={MAX_TITLE_LEN}
          placeholder="Room or study spot"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
      </div>
    </FormDialog>
  );
}

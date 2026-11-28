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
import { Select } from '../ui/Select';
import { BlockOverlapAlerts } from './BlockOverlapAlerts';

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

  const buildPayload = (day: DayIndex, sMin: number, eMin: number): Omit<TimetableBlock, 'id'> => ({
    title: trimmedTitle,
    subjectId: subjectId || undefined,
    day,
    startMin: sMin,
    endMin: eMin,
    kind,
    location: location.trim() || undefined,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidNormal || startMin === null || endMin === null) return;
    if (initial) {
      onSaveSingle(initial.id, buildPayload(days[0], startMin, endMin));
    } else if (days.length === 1) {
      onSaveSingle(null, buildPayload(days[0], startMin, endMin));
    } else {
      onSaveMultiple(days.map((d) => buildPayload(d, startMin, endMin)));
    }
    onClose();
  };

  const handleSplitMidnight = () => {
    if (!canSplitMidnight || startMin === null || endMin === null) return;
    const items: Array<Omit<TimetableBlock, 'id'>> = [];
    for (const d of days) {
      const nextDay = ((d + 1) % 7) as DayIndex;
      items.push(buildPayload(d, startMin, 1440));
      items.push(buildPayload(nextDay, 0, endMin));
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
        <Select
          id="blk-kind"
          label="Kind"
          value={kind}
          options={[
            { value: 'class', label: 'Class' },
            { value: 'study', label: 'Study' },
            { value: 'break', label: 'Break' },
            { value: 'other', label: 'Other' },
          ]}
          onChange={(val) => setKind(val as TimetableBlock['kind'])}
        />

        <Select
          id="blk-sub"
          label="Subject (optional)"
          value={subjectId}
          options={[
            { value: '', label: 'No subject' },
            ...(initial?.subjectId && !subjects.some((s) => s.id === initial.subjectId)
              ? [{ value: initial.subjectId, label: 'Deleted subject' }]
              : []),
            ...subjects.map((s) => ({ value: s.id, label: s.name })),
          ]}
          onChange={setSubjectId}
        />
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

      <BlockOverlapAlerts
        tooShort={tooShort}
        crossesMidnight={crossesMidnight}
        canSplitMidnight={canSplitMidnight}
        startStr={startStr}
        endStr={endStr}
        overlappingBlocks={overlappingBlocks}
        onSplitMidnight={handleSplitMidnight}
      />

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

import React, { useEffect, useState } from 'react';
import { todayKey } from '../../lib/dates';
import { MAX_TITLE_LEN } from '../../lib/schemas';
import { useStore } from '../../store/useStore';
import type { Exam } from '../../types';
import { Button } from '../ui/Button';
import { FormDialog } from '../ui/FormDialog';

interface ExamFormDialogProps {
  open: boolean;
  initial?: Exam | null;
  onClose: () => void;
  onSave: (data: Omit<Exam, 'id'>) => void;
}

export function ExamFormDialog({
  open,
  initial,
  onClose,
  onSave,
}: ExamFormDialogProps) {
  const subjects = useStore((s) => s.subjects);
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [date, setDate] = useState(todayKey());
  const [time, setTime] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setTitle(initial.title);
      setSubjectId(initial.subjectId ?? '');
      setDate(initial.date);
      setTime(initial.time ?? '');
    } else {
      setTitle('');
      setSubjectId(subjects[0]?.id ?? '');
      setDate(todayKey());
      setTime('09:30');
    }
  }, [open, initial, subjects]);

  const trimmed = title.trim();
  const isValid = trimmed.length > 0 && trimmed.length <= MAX_TITLE_LEN && Boolean(date);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    onSave({
      title: trimmed,
      subjectId: subjectId || undefined,
      date,
      time: time || undefined,
    });
    onClose();
  };

  return (
    <FormDialog
      open={open}
      title={initial ? 'Edit exam' : 'Add exam'}
      onClose={onClose}
      onSubmit={handleSubmit}
      footer={
        <>
          <Button variant="text" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={!isValid} icon="save">
            {initial ? 'Save exam' : 'Add exam'}
          </Button>
        </>
      }
    >
      <div className="m3-field">
        <label htmlFor="exm-title" className="m3-field-label">
          Exam title
        </label>
        <input
          id="exm-title"
          type="text"
          className="m3-input"
          maxLength={MAX_TITLE_LEN}
          placeholder="e.g., Algorithms Midterm"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          autoFocus
        />
      </div>

      <div className="m3-field">
        <label htmlFor="exm-sub" className="m3-field-label">
          Subject (optional)
        </label>
        <select
          id="exm-sub"
          className="m3-select"
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value)}
        >
          <option value="">No subject</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      <div className="sf-grid-2">
        <div className="m3-field">
          <label htmlFor="exm-date" className="m3-field-label">
            Date
          </label>
          <input
            id="exm-date"
            type="date"
            className="m3-input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>
        <div className="m3-field">
          <label htmlFor="exm-time" className="m3-field-label">
            Time (optional)
          </label>
          <input
            id="exm-time"
            type="time"
            className="m3-input"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </div>
      </div>
    </FormDialog>
  );
}

import React, { useEffect, useMemo, useState } from 'react';
import { MAX_TITLE_LEN } from '../../lib/schemas';
import { harmonizeSubjectColor, isValidHexColor } from '../../theme/m3';
import { useTheme } from '../../theme/ThemeProvider';
import type { Subject, Topic } from '../../types';
import { Button } from '../ui/Button';
import { ColorSwatchPicker } from '../ui/ColorSwatchPicker';
import { FormDialog } from '../ui/FormDialog';
import { Icon } from '../ui/Icon';
import { Slider } from '../ui/Slider';
import { TopicsEditor } from './TopicsEditor';

export const SUBJECT_COLOR_OPTIONS = [
  { hex: '#4F46E5', name: 'Indigo' },
  { hex: '#0D9488', name: 'Teal' },
  { hex: '#D97706', name: 'Amber' },
  { hex: '#DB2777', name: 'Pink' },
  { hex: '#16A34A', name: 'Green' },
  { hex: '#0284C7', name: 'Sky' },
  { hex: '#7C3AED', name: 'Violet' },
  { hex: '#DC2626', name: 'Crimson' },
  { hex: '#EA580C', name: 'Tangerine' },
  { hex: '#059669', name: 'Emerald' },
];

export const SUBJECT_ICONS = [
  'code', 'functions', 'science', 'memory', 'edit_note', 'book_2',
  'calculate', 'biotech', 'psychology', 'storage', 'lan', 'security',
  'analytics', 'history_edu', 'translate', 'architecture', 'public', 'balance',
  'palette', 'music_note', 'medical_services', 'terminal', 'eco', 'rocket_launch',
];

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
  const [color, setColor] = useState(SUBJECT_COLOR_OPTIONS[0].hex);
  const [icon, setIcon] = useState('book_2');
  const [weeklyGoalHours, setWeeklyGoalHours] = useState(5);
  const [topics, setTopics] = useState<Topic[]>([]);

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
      setColor(SUBJECT_COLOR_OPTIONS[0].hex);
      setIcon('book_2');
      setWeeklyGoalHours(5);
      setTopics([]);
    }
  }, [open, initial]);

  const trimmedName = name.trim();
  const duplicateWarning = useMemo(() => {
    if (!trimmedName) return false;
    const lower = trimmedName.toLowerCase();
    return existingNames.some(
      (n) => n.toLowerCase() === lower && (!initial || initial.name.toLowerCase() !== lower),
    );
  }, [trimmedName, existingNames, initial]);

  const dirty = useMemo(() => {
    if (!open) return false;
    if (!initial) return trimmedName.length > 0 || topics.length > 0;
    return (
      trimmedName !== initial.name ||
      color !== initial.color ||
      icon !== initial.icon ||
      Math.round(weeklyGoalHours * 60) !== initial.weeklyGoalMin ||
      JSON.stringify(topics) !== JSON.stringify(initial.topics)
    );
  }, [open, initial, trimmedName, color, icon, weeklyGoalHours, topics]);

  const isValid =
    trimmedName.length > 0 && trimmedName.length <= MAX_TITLE_LEN && isValidHexColor(color);
  const previewColor = harmonizeSubjectColor(color, colors.primary);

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

  return (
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
        <ColorSwatchPicker
          value={color}
          presets={SUBJECT_COLOR_OPTIONS}
          harmonize={(hex) => harmonizeSubjectColor(hex, colors.primary)}
          onChange={setColor}
          ariaLabel="Subject color"
        />
      </div>

      <div className="m3-field">
        <span className="m3-field-label">Icon</span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(42px, 1fr))', gap: 6 }}>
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
                  borderRadius: selected ? '14px' : 'var(--md-sys-shape-corner-small)',
                  border: selected ? `2px solid ${previewColor}` : '1px solid var(--md-sys-color-outline-variant)',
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

      <Slider
        id="sub-goal"
        label="Weekly study goal"
        valueText={`${weeklyGoalHours}h / week`}
        value={weeklyGoalHours}
        min={0}
        max={40}
        step={0.5}
        onChange={setWeeklyGoalHours}
      />

      <TopicsEditor subjectName={trimmedName} topics={topics} onChange={setTopics} />
    </FormDialog>
  );
}

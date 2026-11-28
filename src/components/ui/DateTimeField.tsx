import { useEffect, useRef, useState } from 'react';
import {
  addDays,
  addMonths,
  endOfMonth,
  format,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { formatShortDate, hhmmToMinutes, parseLocalDateKey, todayKey } from '../../lib/dates';
import { Button } from './Button';
import { Icon } from './Icon';

interface DateFieldProps {
  id?: string;
  label: string;
  value: string; // YYYY-MM-DD or ''
  maxDate?: string;
  optional?: boolean;
  onChange: (value: string) => void;
}

export function DateField({
  id,
  label,
  value,
  maxDate,
  optional = false,
  onChange,
}: DateFieldProps) {
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() =>
    value ? startOfMonth(parseLocalDateKey(value)) : startOfMonth(new Date()),
  );
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setViewMonth(value ? startOfMonth(parseLocalDateKey(value)) : startOfMonth(new Date()));
    const onOut = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOut);
    document.addEventListener('keydown', onEsc, true);
    return () => {
      document.removeEventListener('mousedown', onOut);
      document.removeEventListener('keydown', onEsc, true);
    };
  }, [open, value]);

  const monthStart = startOfMonth(viewMonth);
  const monthEnd = endOfMonth(viewMonth);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const days = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  const today = todayKey();

  return (
    <div className="m3-field" ref={wrapRef} style={{ position: 'relative' }}>
      <span className="m3-field-label">{label}</span>
      <div className="sf-row" style={{ flexWrap: 'nowrap', gap: 6 }}>
        <button
          id={id}
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="m3-custom-select-btn m3-interactive"
          style={{ width: '100%', minHeight: 48, padding: '10px 14px', fontSize: 15 }}
        >
          <span>{value ? formatShortDate(value) : 'No date'}</span>
          <Icon name="event" size={20} style={{ color: 'var(--md-sys-color-on-surface-variant)' }} />
        </button>
        {optional && value && (
          <button
            type="button"
            className="sf-icon-btn"
            style={{ width: 42, height: 42 }}
            aria-label={`Clear ${label}`}
            onClick={() => onChange('')}
          >
            <Icon name="close" size={18} />
          </button>
        )}
      </div>

      {open && (
        <div className="m3-popover-panel" style={{ width: 296 }} role="dialog" aria-label={label}>
          <div className="sf-row" style={{ justifyContent: 'space-between' }}>
            <button
              type="button"
              className="sf-icon-btn"
              style={{ width: 36, height: 36 }}
              onClick={() => setViewMonth((m) => subMonths(m, 1))}
              aria-label="Previous month"
            >
              <Icon name="chevron_left" size={20} />
            </button>
            <span className="t-title-small">{format(viewMonth, 'MMMM yyyy')}</span>
            <button
              type="button"
              className="sf-icon-btn"
              style={{ width: 36, height: 36 }}
              onClick={() => setViewMonth((m) => addMonths(m, 1))}
              aria-label="Next month"
            >
              <Icon name="chevron_right" size={20} />
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, textAlign: 'center' }}>
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
              <span key={i} className="t-label-small" style={{ color: 'var(--md-sys-color-on-surface-variant)', padding: '4px 0' }}>
                {d}
              </span>
            ))}
            {days.map((d) => {
              const key = format(d, 'yyyy-MM-dd');
              const inMonth = d >= monthStart && d <= monthEnd;
              const disabled = Boolean(maxDate && key > maxDate);
              const selected = key === value;
              const isToday = key === today;
              return (
                <button
                  key={key}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    onChange(key);
                    setOpen(false);
                  }}
                  style={{
                    height: 36,
                    borderRadius: '50%',
                    border: isToday && !selected ? '1px solid var(--md-sys-color-primary)' : 'none',
                    backgroundColor: selected ? 'var(--md-sys-color-primary)' : 'transparent',
                    color: selected
                      ? 'var(--md-sys-color-on-primary)'
                      : inMonth
                        ? 'var(--md-sys-color-on-surface)'
                        : 'var(--md-sys-color-on-surface-variant)',
                    opacity: disabled ? 0.3 : inMonth ? 1 : 0.45,
                    cursor: disabled ? 'not-allowed' : 'pointer',
                    fontWeight: selected || isToday ? 600 : 400,
                    fontSize: 13,
                  }}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>

          <div className="sf-row" style={{ justifyContent: 'space-between' }}>
            <Button
              size="sm"
              variant="text"
              onClick={() => {
                onChange(today);
                setOpen(false);
              }}
            >
              Today
            </Button>
            <Button size="sm" variant="text" onClick={() => setOpen(false)}>
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

interface TimeFieldProps {
  id?: string;
  label: string;
  value: string; // HH:MM
  optional?: boolean;
  onChange: (value: string) => void;
}

const HOURS_24 = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
const MINS_12 = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0'));

export function TimeField({
  id,
  label,
  value,
  optional = false,
  onChange,
}: TimeFieldProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const totalMin = hhmmToMinutes(value) ?? 540;
  const curH = String(Math.floor(totalMin / 60) % 24).padStart(2, '0');
  const curM = String(totalMin % 60).padStart(2, '0');

  useEffect(() => {
    if (!open) return;
    const onOut = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOut);
    document.addEventListener('keydown', onEsc, true);
    return () => {
      document.removeEventListener('mousedown', onOut);
      document.removeEventListener('keydown', onEsc, true);
    };
  }, [open]);

  return (
    <div className="m3-field" ref={wrapRef} style={{ position: 'relative' }}>
      <span className="m3-field-label">{label}</span>
      <div className="sf-row" style={{ flexWrap: 'nowrap', gap: 6 }}>
        <button
          id={id}
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="m3-custom-select-btn m3-interactive"
          style={{ width: '100%', minHeight: 48, padding: '10px 14px', fontSize: 15 }}
        >
          <span>{value || 'No time'}</span>
          <Icon name="schedule" size={20} style={{ color: 'var(--md-sys-color-on-surface-variant)' }} />
        </button>
        {optional && value && (
          <button
            type="button"
            className="sf-icon-btn"
            style={{ width: 42, height: 42 }}
            aria-label={`Clear ${label}`}
            onClick={() => onChange('')}
          >
            <Icon name="close" size={18} />
          </button>
        )}
      </div>

      {open && (
        <div className="m3-popover-panel" style={{ width: 240 }} role="dialog" aria-label={label}>
          <div className="t-label-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            Select hour &amp; minute
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div style={{ maxHeight: 180, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
              {HOURS_24.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => onChange(`${h}:${curM}`)}
                  className={`m3-custom-select-item ${h === curH ? 'selected' : ''}`}
                  style={{ minHeight: 34, padding: '4px 10px', borderRadius: 8 }}
                >
                  {h}:00
                </button>
              ))}
            </div>
            <div style={{ maxHeight: 180, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
              {MINS_12.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    onChange(`${curH}:${m}`);
                    setOpen(false);
                  }}
                  className={`m3-custom-select-item ${m === curM ? 'selected' : ''}`}
                  style={{ minHeight: 34, padding: '4px 10px', borderRadius: 8 }}
                >
                  :{m}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

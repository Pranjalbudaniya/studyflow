import { useEffect, useId, useRef, useState } from 'react';
import { Icon } from './Icon';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectProps {
  id?: string;
  label?: string;
  'aria-label'?: string;
  value: string;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  compact?: boolean;
  onChange: (value: string) => void;
}

export function Select({
  id,
  label,
  'aria-label': ariaLabel,
  value,
  options,
  placeholder = 'Select…',
  disabled = false,
  compact = false,
  onChange,
}: SelectProps) {
  const autoId = useId();
  const controlId = id ?? autoId;
  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const wrapRef = useRef<HTMLDivElement>(null);

  const selected = options.find((opt) => opt.value === value);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlightIdx((prev) => Math.min(options.length - 1, prev + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightIdx((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'Enter' && highlightIdx >= 0) {
        const opt = options[highlightIdx];
        if (opt && !opt.disabled) {
          e.preventDefault();
          onChange(opt.value);
          setOpen(false);
        }
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey, true);
    };
  }, [open, options, highlightIdx, onChange]);

  const toggleOpen = () => {
    if (disabled) return;
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        const rect = wrapRef.current?.getBoundingClientRect();
        setOpenUp(Boolean(rect && window.innerHeight - rect.bottom < 220 && rect.top > 220));
        const idx = options.findIndex((o) => o.value === value);
        setHighlightIdx(idx >= 0 ? idx : 0);
      }
      return next;
    });
  };

  return (
    <div className="m3-field" ref={wrapRef} style={{ position: 'relative', width: compact ? 'auto' : '100%' }}>
      {label && (
        <label htmlFor={controlId} className="m3-field-label">
          {label}
        </label>
      )}
      <button
        id={controlId}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel ?? label}
        onClick={toggleOpen}
        className="m3-custom-select-btn m3-interactive"
        style={{
          minHeight: compact ? 38 : 48,
          padding: compact ? '6px 10px 6px 12px' : '10px 12px 10px 14px',
          fontSize: compact ? 13 : 16,
          width: compact ? 'auto' : '100%',
        }}
      >
        <span
          style={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            flex: 1,
            textAlign: 'left',
          }}
        >
          {selected ? selected.label : placeholder}
        </span>
        <Icon
          name={open ? 'expand_less' : 'expand_more'}
          size={compact ? 18 : 20}
          style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-labelledby={controlId}
          className="m3-custom-select-menu"
          style={openUp ? { bottom: 'calc(100% + 4px)' } : { top: 'calc(100% + 4px)' }}
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isHighlighted = idx === highlightIdx;
            return (
              <button
                key={`${opt.value}_${idx}`}
                type="button"
                role="option"
                aria-selected={isSelected}
                disabled={opt.disabled}
                onMouseEnter={() => setHighlightIdx(idx)}
                onClick={() => {
                  if (opt.disabled) return;
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`m3-custom-select-item ${isSelected ? 'selected' : ''} ${isHighlighted ? 'highlighted' : ''}`}
              >
                <span
                  style={{
                    flex: 1,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    textAlign: 'left',
                  }}
                >
                  {opt.label}
                </span>
                {isSelected && (
                  <Icon name="check" size={18} style={{ color: 'var(--md-sys-color-primary)' }} />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { hexToHsv, hsvToHex, isValidHexColor } from '../../theme/m3';
import { Button } from './Button';
import { Icon } from './Icon';

export interface ColorOption {
  hex: string;
  name: string;
}

interface ColorSwatchPickerProps {
  value: string;
  presets: ColorOption[];
  harmonize?: (hex: string) => string;
  onChange: (hex: string) => void;
  ariaLabel?: string;
}

export function ColorSwatchPicker({
  value,
  presets,
  harmonize,
  onChange,
  ariaLabel = 'Choose color',
}: ColorSwatchPickerProps) {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [hsv, setHsv] = useState(() => hexToHsv(value));
  const [hexDraft, setHexDraft] = useState(value.toUpperCase());
  const wrapRef = useRef<HTMLDivElement>(null);
  const padRef = useRef<HTMLDivElement>(null);
  const draggingPadRef = useRef(false);

  const normalized = value.toUpperCase();
  const isCustomActive = !presets.some((p) => p.hex.toUpperCase() === normalized);

  useEffect(() => {
    if (!popoverOpen) return;
    setHsv(hexToHsv(value));
    setHexDraft(value.toUpperCase());
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setPopoverOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc, true);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc, true);
    };
  }, [popoverOpen, value]);

  const updateFromHsv = (nextHsv: { h: number; s: number; v: number }) => {
    setHsv(nextHsv);
    const nextHex = hsvToHex(nextHsv.h, nextHsv.s, nextHsv.v);
    setHexDraft(nextHex);
    onChange(nextHex);
  };

  const handlePadPointer = (clientX: number, clientY: number) => {
    const rect = padRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    const s = Math.max(0, Math.min(100, Math.round(((clientX - rect.left) / rect.width) * 100)));
    const v = Math.max(0, Math.min(100, Math.round((1 - (clientY - rect.top) / rect.height) * 100)));
    updateFromHsv({ ...hsv, s, v });
  };

  const pureHueHex = hsvToHex(hsv.h, 100, 100);
  const displayCustom = harmonize ? harmonize(value) : normalized;

  return (
    <div ref={wrapRef} style={{ position: 'relative' }}>
      <div className="sf-row" role="radiogroup" aria-label={ariaLabel} style={{ gap: 10 }}>
        {presets.map((preset) => {
          const selected = normalized === preset.hex.toUpperCase();
          const dotColor = harmonize ? harmonize(preset.hex) : preset.hex;
          return (
            <button
              key={preset.hex}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={preset.name}
              title={preset.name}
              onClick={() => onChange(preset.hex)}
              className={`m3-color-dot ${selected ? 'selected' : ''}`}
              style={{ backgroundColor: dotColor }}
            >
              {selected && <Icon name="check" size={18} />}
            </button>
          );
        })}

        <button
          type="button"
          aria-label="Custom color picker"
          aria-expanded={popoverOpen}
          title={`Custom color (${normalized})`}
          onClick={() => setPopoverOpen((v) => !v)}
          className={`m3-color-dot m3-color-dot--custom ${isCustomActive ? 'selected' : ''}`}
          style={{
            background: isCustomActive
              ? displayCustom
              : 'conic-gradient(from 0deg, #ff595e, #ffca3a, #8ac926, #1982c4, #6a4c93, #ff595e)',
          }}
        >
          <span className="m3-color-dot-badge">
            <Icon name="palette" size={16} />
          </span>
        </button>
      </div>

      {popoverOpen && (
        <div className="m3-popover-panel" role="dialog" aria-label="Custom color picker">
          <div
            ref={padRef}
            onPointerDown={(e) => {
              draggingPadRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              handlePadPointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (draggingPadRef.current) handlePadPointer(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              draggingPadRef.current = false;
            }}
            style={{
              position: 'relative',
              width: '100%',
              height: 150,
              borderRadius: 'var(--md-sys-shape-corner-medium)',
              backgroundColor: pureHueHex,
              backgroundImage:
                'linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)',
              cursor: 'crosshair',
              touchAction: 'none',
            }}
          >
            <span
              style={{
                position: 'absolute',
                left: `${hsv.s}%`,
                top: `${100 - hsv.v}%`,
                transform: 'translate(-50%, -50%)',
                width: 18,
                height: 18,
                borderRadius: '50%',
                border: '2.5px solid #fff',
                boxShadow: '0 1px 4px rgba(0,0,0,0.45)',
                backgroundColor: hsvToHex(hsv.h, hsv.s, hsv.v),
                pointerEvents: 'none',
              }}
            />
          </div>

          {/* Custom Hue Bar */}
          <div className="m3-field">
            <span className="m3-field-label">Hue ({hsv.h}°)</span>
            <div
              role="slider"
              tabIndex={0}
              aria-label="Hue"
              aria-valuemin={0}
              aria-valuemax={360}
              aria-valuenow={hsv.h}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                const rect = e.currentTarget.getBoundingClientRect();
                const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                updateFromHsv({ ...hsv, h: Math.round(pct * 360) });
              }}
              onPointerMove={(e) => {
                if (e.buttons !== 1) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                updateFromHsv({ ...hsv, h: Math.round(pct * 360) });
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') updateFromHsv({ ...hsv, h: (hsv.h + 10) % 360 });
                if (e.key === 'ArrowLeft') updateFromHsv({ ...hsv, h: (hsv.h + 350) % 360 });
              }}
              style={{
                position: 'relative',
                height: 16,
                borderRadius: 9999,
                background:
                  'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)',
                cursor: 'pointer',
                touchAction: 'none',
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  left: `${(hsv.h / 360) * 100}%`,
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  backgroundColor: pureHueHex,
                  border: '2.5px solid var(--md-sys-color-surface)',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.4)',
                }}
              />
            </div>
          </div>

          <div className="sf-row" style={{ flexWrap: 'nowrap', gap: 8 }}>
            <span
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                backgroundColor: displayCustom,
                border: '2px solid var(--md-sys-color-outline-variant)',
                flexShrink: 0,
              }}
            />
            <input
              type="text"
              className="m3-input"
              style={{ minHeight: 40, fontFamily: 'monospace' }}
              value={hexDraft}
              maxLength={7}
              aria-label="Hex color code"
              onChange={(e) => {
                const raw = e.target.value.toUpperCase();
                setHexDraft(raw);
                if (isValidHexColor(raw)) {
                  setHsv(hexToHsv(raw));
                  onChange(raw);
                }
              }}
            />
            <Button size="sm" variant="tonal" onClick={() => setPopoverOpen(false)}>
              Done
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

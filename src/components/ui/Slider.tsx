import { useRef } from 'react';

interface SliderProps {
  id?: string;
  label: string;
  valueText: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}

export function Slider({
  id,
  label,
  valueText,
  value,
  min,
  max,
  step = 1,
  onChange,
}: SliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pct = max > min ? Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100)) : 0;

  const updateFromClientX = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const raw = min + ratio * (max - min);
    const snapped = Math.round(raw / step) * step;
    const clamped = Math.max(min, Math.min(max, Number(snapped.toFixed(4))));
    onChange(clamped);
  };

  return (
    <div className="m3-field">
      <div className="sf-row" style={{ justifyContent: 'space-between' }}>
        <label htmlFor={id} className="m3-field-label">
          {label}
        </label>
        <span
          className="t-label-large"
          style={{
            padding: '2px 10px',
            borderRadius: 'var(--md-sys-shape-corner-full)',
            backgroundColor: 'var(--md-sys-color-primary-container)',
            color: 'var(--md-sys-color-on-primary-container)',
          }}
        >
          {valueText}
        </span>
      </div>

      <div
        id={id}
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={valueText}
        className="m3-slider-track-wrap"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1) updateFromClientX(e.clientX);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
            e.preventDefault();
            onChange(Math.min(max, Number((value + step).toFixed(4))));
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
            e.preventDefault();
            onChange(Math.max(min, Number((value - step).toFixed(4))));
          }
        }}
      >
        <div className="m3-slider-inactive">
          <div className="m3-slider-active" style={{ width: `${pct}%` }} />
          <span className="m3-slider-stop" />
        </div>
        <div className="m3-slider-handle" style={{ left: `${pct}%` }} />
      </div>
    </div>
  );
}

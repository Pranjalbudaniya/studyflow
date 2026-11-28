interface ProgressRingProps {
  valuePct: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
}

export function ProgressRing({
  valuePct,
  size = 56,
  strokeWidth = 5,
  color = 'var(--md-sys-color-primary)',
  label,
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(valuePct) ? valuePct : 0));
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;

  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height: size,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }} aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--md-sys-color-surface-container-highest)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 300ms cubic-bezier(0.2, 0, 0, 1)' }}
        />
      </svg>
      <span
        className="t-label-small"
        style={{
          position: 'absolute',
          fontWeight: 600,
          color: 'var(--md-sys-color-on-surface)',
        }}
      >
        {label ?? `${Math.round(clamped)}%`}
      </span>
    </div>
  );
}

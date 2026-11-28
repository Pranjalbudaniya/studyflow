import { formatTimerMs } from '../../lib/dates';
import type { TimerState } from '../../types';
import { ProgressRing } from '../ui/ProgressRing';

interface TimerRingDisplayProps {
  timer: TimerState;
  displayMs: number;
  progressPct: number;
  isBreak: boolean;
}

export function TimerRingDisplay({
  timer,
  displayMs,
  progressPct,
  isBreak,
}: TimerRingDisplayProps) {
  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '4px 0',
      }}
    >
      <ProgressRing
        valuePct={timer.status === 'idle' && timer.kind !== 'stopwatch' ? 0 : progressPct}
        size={184}
        strokeWidth={10}
        color={isBreak ? 'var(--md-sys-color-tertiary)' : 'var(--md-sys-color-primary)'}
        label=""
      />
      <div
        style={{
          position: 'absolute',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <span className="t-display-small" style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>
          {formatTimerMs(displayMs)}
        </span>
        <span className="t-label-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
          {timer.status === 'running'
            ? 'Running'
            : timer.status === 'paused'
              ? 'Paused'
              : isBreak
                ? 'Break ready'
                : 'Ready'}
        </span>
      </div>
    </div>
  );
}

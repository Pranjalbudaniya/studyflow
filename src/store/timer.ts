import type { PomodoroSettings, TimerState } from '../types';

export const MAX_UNATTENDED_TIMER_MS = 12 * 60 * 60 * 1000;
export const MIN_SAVE_SESSION_MS = 60 * 1000;

export function createIdleTimer(pomodoro: PomodoroSettings): TimerState {
  return {
    status: 'idle',
    kind: 'focus',
    accumulatedMs: 0,
    targetMs: pomodoro.focus * 60 * 1000,
    cycle: 1,
  };
}

export function getTargetMsForKind(
  kind: TimerState['kind'],
  pomodoro: PomodoroSettings,
): number | undefined {
  if (kind === 'stopwatch') return undefined;
  if (kind === 'focus') return pomodoro.focus * 60 * 1000;
  if (kind === 'short') return pomodoro.short * 60 * 1000;
  return pomodoro.long * 60 * 1000;
}

export function getElapsedMs(timer: TimerState, nowMs = Date.now()): number {
  const runningDelta =
    timer.status === 'running' && typeof timer.startedAt === 'number'
      ? Math.max(0, nowMs - timer.startedAt)
      : 0;
  return Math.max(0, timer.accumulatedMs + runningDelta);
}

export function getDisplayMs(timer: TimerState, nowMs = Date.now()): number {
  const elapsed = getElapsedMs(timer, nowMs);
  if (timer.kind === 'stopwatch' || !timer.targetMs) {
    return elapsed;
  }
  return Math.max(0, timer.targetMs - elapsed);
}

export function isPomodoroComplete(timer: TimerState, nowMs = Date.now()): boolean {
  if (timer.kind === 'stopwatch' || !timer.targetMs) return false;
  return getElapsedMs(timer, nowMs) >= timer.targetMs;
}

export function getNextPomodoroKind(
  currentKind: TimerState['kind'],
  cycle: number,
  pomodoro: PomodoroSettings,
): { nextKind: 'focus' | 'short' | 'long'; nextCycle: number } {
  if (currentKind === 'focus') {
    const isLong = cycle % Math.max(1, pomodoro.cyclesBeforeLong) === 0;
    return {
      nextKind: isLong ? 'long' : 'short',
      nextCycle: cycle,
    };
  }
  return {
    nextKind: 'focus',
    nextCycle: cycle + 1,
  };
}

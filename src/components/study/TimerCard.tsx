import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatTimerMs } from '../../lib/dates';
import { MAX_NOTE_LEN } from '../../lib/schemas';
import {
  getDisplayMs,
  getElapsedMs,
  getTargetMsForKind,
  MIN_SAVE_SESSION_MS,
} from '../../store/timer';
import { useStore } from '../../store/useStore';
import type { TimerState } from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { Icon } from '../ui/Icon';
import { ProgressRing } from '../ui/ProgressRing';
import { useSnackbar } from '../ui/Snackbar';
import { FocusRatingDialog } from './FocusRatingDialog';
import { useTimerNow } from './useTimerNow';

export function TimerCard() {
  const subjects = useStore((s) => s.subjects);
  const timer = useStore((s) => s.timer);
  const settings = useStore((s) => s.settings);
  const setTimer = useStore((s) => s.setTimer);
  const resetTimer = useStore((s) => s.resetTimer);
  const addSession = useStore((s) => s.addSession);
  const updateSession = useStore((s) => s.updateSession);
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const now = useTimerNow();

  const [pendingModeSwitch, setPendingModeSwitch] = useState<TimerState['kind'] | null>(null);
  const [ratingTarget, setRatingTarget] = useState<{ id: string; minutes: number } | null>(null);

  const selectedSubjectId =
    timer.subjectId && subjects.some((s) => s.id === timer.subjectId)
      ? timer.subjectId
      : subjects[0]?.id ?? '';

  useEffect(() => {
    if (!timer.subjectId && subjects[0]?.id) {
      setTimer((prev) => ({ ...prev, subjectId: subjects[0].id }));
    }
  }, [timer.subjectId, subjects, setTimer]);

  const elapsedMs = getElapsedMs(timer, now);
  const displayMs = getDisplayMs(timer, now);
  const progressPct =
    timer.kind !== 'stopwatch' && timer.targetMs && timer.targetMs > 0
      ? Math.min(100, Math.round((elapsedMs / timer.targetMs) * 100))
      : Math.min(100, Math.round(((elapsedMs / 60000) % 60) * (100 / 60)));

  const isBreak = timer.kind === 'short' || timer.kind === 'long';
  const noSubjects = subjects.length === 0;

  const handleStart = () => {
    if (noSubjects && !isBreak) return;
    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'default'
    ) {
      Notification.requestPermission().catch(() => {});
    }
    setTimer((prev) => ({
      ...prev,
      status: 'running',
      subjectId: prev.subjectId || selectedSubjectId,
      startedAt: Date.now(),
      targetMs: getTargetMsForKind(prev.kind, settings.pomodoro),
    }));
  };

  const handlePause = () => {
    setTimer((prev) => ({
      ...prev,
      status: 'paused',
      accumulatedMs: getElapsedMs(prev, Date.now()),
      startedAt: undefined,
    }));
  };

  const handleResume = () => {
    setTimer((prev) => ({
      ...prev,
      status: 'running',
      startedAt: Date.now(),
    }));
  };

  const handleStopAndSave = () => {
    const totalMs = getElapsedMs(timer, Date.now());
    if (isBreak) {
      resetTimer('focus', selectedSubjectId);
      enqueueSnackbar({ message: 'Break ended' });
      return;
    }
    if (totalMs < MIN_SAVE_SESSION_MS) {
      resetTimer(timer.kind, selectedSubjectId);
      enqueueSnackbar({ message: 'Session under 1 minute discarded' });
      return;
    }
    const subId = selectedSubjectId;
    if (!subId) {
      enqueueSnackbar({ message: 'Select a subject before saving' });
      return;
    }
    const durationMin = Math.max(1, Math.min(720, Math.round(totalMs / 60000)));
    const startIso = new Date(Date.now() - durationMin * 60000).toISOString();
    const sessionId = addSession({
      subjectId: subId,
      start: startIso,
      durationMin,
      mode: timer.kind === 'stopwatch' ? 'stopwatch' : 'pomodoro',
      note: timer.note?.trim() || undefined,
    });
    resetTimer(timer.kind, subId);
    enqueueSnackbar({ message: `Saved ${durationMin} min study session` });
    setRatingTarget({ id: sessionId, minutes: durationMin });
  };

  const handleDiscard = () => {
    resetTimer(timer.kind, selectedSubjectId);
    enqueueSnackbar({ message: 'Timer discarded' });
  };

  const requestKindChange = (nextKind: TimerState['kind']) => {
    if (nextKind === timer.kind) return;
    if (timer.status !== 'idle') {
      setPendingModeSwitch(nextKind);
      return;
    }
    resetTimer(nextKind, selectedSubjectId);
  };

  return (
    <>
      <Card variant="filled">
        <div
          className="sf-stack"
          style={{ alignItems: 'center', textAlign: 'center', maxWidth: 560, margin: '0 auto', gap: 16 }}
        >
          <div className="sf-row" style={{ justifyContent: 'center', gap: 8 }}>
            <div className="m3-segmented" role="group" aria-label="Timer mode">
              <button
                type="button"
                className={`m3-segmented-btn ${timer.kind !== 'stopwatch' ? 'selected' : ''}`}
                onClick={() => requestKindChange('focus')}
              >
                Pomodoro
              </button>
              <button
                type="button"
                className={`m3-segmented-btn ${timer.kind === 'stopwatch' ? 'selected' : ''}`}
                onClick={() => requestKindChange('stopwatch')}
              >
                Stopwatch
              </button>
            </div>
          </div>

          {timer.kind !== 'stopwatch' && (
            <div className="sf-row" style={{ justifyContent: 'center', gap: 8 }}>
              {(
                [
                  { kind: 'focus', label: `Focus ${settings.pomodoro.focus}m` },
                  { kind: 'short', label: `Short ${settings.pomodoro.short}m` },
                  { kind: 'long', label: `Long ${settings.pomodoro.long}m` },
                ] as const
              ).map((phase) => (
                <button
                  key={phase.kind}
                  type="button"
                  className={`m3-chip ${timer.kind === phase.kind ? 'selected' : ''}`}
                  onClick={() => requestKindChange(phase.kind)}
                >
                  {phase.label}
                </button>
              ))}
              <span className="t-label-medium" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
                Cycle {timer.cycle}/{settings.pomodoro.cyclesBeforeLong}
              </span>
            </div>
          )}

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

          {noSubjects ? (
            <div
              className="sf-row"
              style={{
                justifyContent: 'center',
                padding: '10px 14px',
                borderRadius: 'var(--md-sys-shape-corner-medium)',
                backgroundColor: 'var(--md-sys-color-surface)',
              }}
            >
              <Icon name="info" size={18} />
              <span className="t-body-medium">Add a subject before starting a study session.</span>
              <Button size="sm" icon="add" onClick={() => navigate('/subjects')}>
                Add a subject first
              </Button>
            </div>
          ) : (
            <div className="sf-grid-2" style={{ width: '100%', textAlign: 'left' }}>
              <div className="m3-field">
                <label htmlFor="timer-subject" className="m3-field-label">
                  Subject
                </label>
                <select
                  id="timer-subject"
                  className="m3-select"
                  value={selectedSubjectId}
                  onChange={(e) =>
                    setTimer((prev) => ({ ...prev, subjectId: e.target.value }))
                  }
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="m3-field">
                <label htmlFor="timer-note" className="m3-field-label">
                  Session note (optional)
                </label>
                <input
                  id="timer-note"
                  type="text"
                  className="m3-input"
                  maxLength={MAX_NOTE_LEN}
                  placeholder="Chapter or problem set..."
                  value={timer.note ?? ''}
                  onChange={(e) =>
                    setTimer((prev) => ({ ...prev, note: e.target.value }))
                  }
                />
              </div>
            </div>
          )}

          <div className="sf-row" style={{ justifyContent: 'center' }}>
            {timer.status === 'idle' && (
              <Button
                icon="play_arrow"
                disabled={noSubjects && !isBreak}
                onClick={handleStart}
              >
                {isBreak ? 'Start break' : 'Start session'}
              </Button>
            )}
            {timer.status === 'running' && (
              <>
                <Button variant="tonal" icon="pause" onClick={handlePause}>
                  Pause
                </Button>
                <Button icon={isBreak ? 'skip_next' : 'stop'} onClick={handleStopAndSave}>
                  {isBreak ? 'End break' : 'Stop & Save'}
                </Button>
              </>
            )}
            {timer.status === 'paused' && (
              <>
                <Button icon="play_arrow" onClick={handleResume}>
                  Resume
                </Button>
                <Button variant="tonal" icon="save" onClick={handleStopAndSave}>
                  {isBreak ? 'End break' : 'Stop & Save'}
                </Button>
                <Button variant="text" onClick={handleDiscard}>
                  Discard
                </Button>
              </>
            )}
          </div>
        </div>
      </Card>

      <ConfirmDialog
        open={pendingModeSwitch !== null}
        title="Switch active timer?"
        description="A timer is already active. Switching modes will discard the current timer progress."
        confirmLabel="Discard & switch"
        onCancel={() => setPendingModeSwitch(null)}
        onConfirm={() => {
          if (pendingModeSwitch) resetTimer(pendingModeSwitch, selectedSubjectId);
        }}
      />

      <FocusRatingDialog
        open={ratingTarget !== null}
        durationMin={ratingTarget?.minutes ?? 0}
        onClose={() => setRatingTarget(null)}
        onRate={(rating) => {
          if (ratingTarget) {
            updateSession(ratingTarget.id, { focusRating: rating });
            enqueueSnackbar({ message: `Focus rating (${rating}/5) saved` });
          }
        }}
      />
    </>
  );
}

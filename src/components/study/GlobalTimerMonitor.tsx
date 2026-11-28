import { useEffect, useRef, useState } from 'react';
import { formatTimerMs } from '../../lib/dates';
import {
  getDisplayMs,
  getElapsedMs,
  getNextPomodoroKind,
  getTargetMsForKind,
  isPomodoroComplete,
  MAX_UNATTENDED_TIMER_MS,
  MIN_SAVE_SESSION_MS,
} from '../../store/timer';
import { useStore } from '../../store/useStore';
import type { ActiveTimerBadge } from '../shell/TopBar';
import { Button } from '../ui/Button';
import { FormDialog } from '../ui/FormDialog';
import { useSnackbar } from '../ui/Snackbar';
import { useTimerNow } from './useTimerNow';

export function useActiveTimerBadge(): ActiveTimerBadge | null {
  const timer = useStore((s) => s.timer);
  const subjects = useStore((s) => s.subjects);
  const now = useTimerNow();

  if (timer.status === 'idle') return null;
  const subName =
    subjects.find((s) => s.id === timer.subjectId)?.name ??
    (timer.kind === 'short' ? 'Short break' : timer.kind === 'long' ? 'Long break' : 'Study');
  const display = formatTimerMs(getDisplayMs(timer, now));
  const shortSub = subName.length > 14 ? `${subName.slice(0, 13)}…` : subName;

  return {
    label: `${display} · ${shortSub}`,
    running: timer.status === 'running',
  };
}

export function GlobalTimerMonitor() {
  const timer = useStore((s) => s.timer);
  const subjects = useStore((s) => s.subjects);
  const settings = useStore((s) => s.settings);
  const setTimer = useStore((s) => s.setTimer);
  const resetTimer = useStore((s) => s.resetTimer);
  const addSession = useStore((s) => s.addSession);
  const { enqueueSnackbar } = useSnackbar();
  const now = useTimerNow();

  const [unattendedHours, setUnattendedHours] = useState<number | null>(null);
  const [orphanedPromptOpen, setOrphanedPromptOpen] = useState(false);
  const [replacementSubId, setReplacementSubId] = useState('');
  const completingRef = useRef(false);

  // Sync live time in document.title
  useEffect(() => {
    if (timer.status === 'idle') {
      document.title = 'StudyFlow — Student Productivity';
      return;
    }
    const clock = formatTimerMs(getDisplayMs(timer, now));
    const kindLabel =
      timer.kind === 'short'
        ? 'Break'
        : timer.kind === 'long'
          ? 'Long Break'
          : timer.kind === 'stopwatch'
            ? 'Stopwatch'
            : 'Focus';
    document.title = `${clock} · ${kindLabel} — StudyFlow`;
  }, [timer, now]);

  // Detect >12h unattended timer
  useEffect(() => {
    if (timer.status === 'idle') {
      setUnattendedHours(null);
      return;
    }
    const elapsed = getElapsedMs(timer, now);
    if (elapsed > MAX_UNATTENDED_TIMER_MS && unattendedHours === null) {
      if (timer.status === 'running') {
        setTimer((prev) => ({
          ...prev,
          status: 'paused',
          accumulatedMs: elapsed,
          startedAt: undefined,
        }));
      }
      setUnattendedHours(Math.round((elapsed / 3600000) * 10) / 10);
    }
  }, [timer, now, unattendedHours, setTimer]);

  // Detect subject deleted mid-timer
  useEffect(() => {
    if (timer.status === 'idle') {
      setOrphanedPromptOpen(false);
      return;
    }
    if (timer.kind === 'short' || timer.kind === 'long') return;
    if (timer.subjectId && !subjects.some((s) => s.id === timer.subjectId)) {
      if (!orphanedPromptOpen) {
        setReplacementSubId(subjects[0]?.id ?? '');
        setOrphanedPromptOpen(true);
      }
    } else {
      setOrphanedPromptOpen(false);
    }
  }, [timer.status, timer.kind, timer.subjectId, subjects, orphanedPromptOpen]);

  // Auto-complete Pomodoro countdown
  useEffect(() => {
    if (timer.status !== 'running' || completingRef.current) return;
    if (!isPomodoroComplete(timer, now)) return;

    const elapsed = getElapsedMs(timer, now);
    if (elapsed > MAX_UNATTENDED_TIMER_MS) return;

    completingRef.current = true;
    const { nextKind, nextCycle } = getNextPomodoroKind(
      timer.kind,
      timer.cycle,
      settings.pomodoro,
    );

    if (timer.kind === 'focus' && elapsed >= MIN_SAVE_SESSION_MS && timer.subjectId) {
      const durationMin = Math.max(1, Math.min(720, Math.round((timer.targetMs ?? elapsed) / 60000)));
      const startIso = new Date(now - durationMin * 60000).toISOString();
      addSession({
        subjectId: timer.subjectId,
        start: startIso,
        durationMin,
        mode: 'pomodoro',
        note: timer.note?.trim() || undefined,
      });
      enqueueSnackbar({
        message: `Pomodoro complete (${durationMin}m saved). Ready for ${nextKind === 'long' ? 'long' : 'short'} break!`,
      });
    } else {
      enqueueSnackbar({ message: 'Break complete — ready for your next focus session!' });
    }

    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      try {
        new Notification('StudyFlow Timer Complete', {
          body: timer.kind === 'focus' ? 'Focus session saved. Take a break!' : 'Break is over!',
        });
      } catch {
        // Ignore notification errors in restricted contexts
      }
    }

    setTimer({
      status: 'idle',
      kind: nextKind,
      subjectId: timer.subjectId,
      accumulatedMs: 0,
      targetMs: getTargetMsForKind(nextKind, settings.pomodoro),
      cycle: nextCycle,
      note: timer.note,
    });
    completingRef.current = false;
  }, [timer, now, settings.pomodoro, addSession, enqueueSnackbar, setTimer]);

  const handleSaveUnattended = () => {
    const subId = timer.subjectId || subjects[0]?.id;
    if (subId && (timer.kind === 'focus' || timer.kind === 'stopwatch')) {
      addSession({
        subjectId: subId,
        start: new Date(Date.now() - 720 * 60000).toISOString(),
        durationMin: 720,
        mode: timer.kind === 'stopwatch' ? 'stopwatch' : 'pomodoro',
        note: timer.note?.trim() || 'Capped at 12h max session',
      });
      enqueueSnackbar({ message: 'Saved 12h session (maximum allowed duration)' });
    }
    setUnattendedHours(null);
    resetTimer();
  };

  return (
    <>
      <FormDialog
        open={unattendedHours !== null}
        title="Timer left running"
        fullScreenMobile={false}
        onClose={() => {
          setUnattendedHours(null);
          resetTimer();
        }}
        footer={
          <>
            <Button
              variant="text"
              onClick={() => {
                setUnattendedHours(null);
                resetTimer();
                enqueueSnackbar({ message: 'Unattended timer discarded' });
              }}
            >
              Discard
            </Button>
            <Button icon="save" onClick={handleSaveUnattended}>
              Save 12h max
            </Button>
          </>
        }
      >
        <p className="t-body-medium" style={{ margin: 0 }}>
          Your study timer ran unattended for {unattendedHours}h. Sessions are capped at 12 hours — save 12h or discard it?
        </p>
      </FormDialog>

      <FormDialog
        open={orphanedPromptOpen}
        title="Active timer subject deleted"
        fullScreenMobile={false}
        onClose={() => {
          setOrphanedPromptOpen(false);
          resetTimer();
        }}
        footer={
          <>
            <Button
              variant="text"
              onClick={() => {
                setOrphanedPromptOpen(false);
                resetTimer();
                enqueueSnackbar({ message: 'Timer discarded' });
              }}
            >
              Discard timer
            </Button>
            <Button
              disabled={!replacementSubId}
              onClick={() => {
                setTimer((prev) => ({ ...prev, subjectId: replacementSubId }));
                setOrphanedPromptOpen(false);
              }}
            >
              Assign subject
            </Button>
          </>
        }
      >
        <div className="sf-stack" style={{ gap: 12 }}>
          <p className="t-body-medium" style={{ margin: 0 }}>
            The subject selected for your active timer was deleted. Choose another subject to keep tracking or discard the timer.
          </p>
          {subjects.length > 0 && (
            <div className="m3-field">
              <label htmlFor="orphan-sub" className="m3-field-label">
                Save under subject
              </label>
              <select
                id="orphan-sub"
                className="m3-select"
                value={replacementSubId}
                onChange={(e) => setReplacementSubId(e.target.value)}
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </FormDialog>
    </>
  );
}

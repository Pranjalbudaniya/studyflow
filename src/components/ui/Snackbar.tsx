import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { createId } from '../../lib/id';

export interface SnackbarItem {
  id: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  durationMs?: number;
}

interface SnackbarContextValue {
  enqueueSnackbar: (item: Omit<SnackbarItem, 'id'>) => void;
}

const SnackbarContext = createContext<SnackbarContextValue | null>(null);

export function SnackbarProvider({ children }: { children: React.ReactNode }) {
  const [queue, setQueue] = useState<SnackbarItem[]>([]);

  const enqueueSnackbar = useCallback((item: Omit<SnackbarItem, 'id'>) => {
    setQueue((prev) => [...prev, { ...item, id: createId('snk') }]);
  }, []);

  const current = queue[0] ?? null;

  const dismissCurrent = useCallback(() => {
    setQueue((prev) => prev.slice(1));
  }, []);

  useEffect(() => {
    if (!current) return;
    const tid = window.setTimeout(
      dismissCurrent,
      current.durationMs ?? (current.onAction ? 6000 : 3500),
    );
    return () => window.clearTimeout(tid);
  }, [current, dismissCurrent]);

  return (
    <SnackbarContext.Provider value={{ enqueueSnackbar }}>
      {children}
      {current && (
        <div className="m3-snackbar-host" role="status" aria-live="polite">
          <div className="m3-snackbar">
            <span className="t-body-medium">{current.message}</span>
            <div className="sf-row" style={{ gap: 4 }}>
              {current.onAction && (
                <button
                  type="button"
                  className="m3-snackbar-action t-label-large"
                  onClick={() => {
                    current.onAction?.();
                    dismissCurrent();
                  }}
                >
                  {current.actionLabel ?? 'Undo'}
                </button>
              )}
              <button
                type="button"
                className="m3-snackbar-action t-label-medium"
                onClick={dismissCurrent}
                aria-label="Dismiss notification"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </SnackbarContext.Provider>
  );
}

export function useSnackbar() {
  const ctx = useContext(SnackbarContext);
  if (!ctx) {
    throw new Error('useSnackbar must be used inside SnackbarProvider');
  }
  return ctx;
}

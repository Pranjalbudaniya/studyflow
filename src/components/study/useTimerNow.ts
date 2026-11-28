import { useEffect, useState } from 'react';
import { useStore } from '../../store/useStore';

export function useTimerNow(): number {
  const status = useStore((s) => s.timer.status);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    setNow(Date.now());
    if (status !== 'running') return;
    const id = window.setInterval(() => {
      setNow(Date.now());
    }, 250);
    return () => window.clearInterval(id);
  }, [status]);

  return now;
}

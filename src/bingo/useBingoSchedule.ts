import { useEffect, useState } from 'react';
import { BINGO_OPENS_AT, isOpenAt, nowMs } from './schedule';

/** Whether the bingo is open, and how long is left. Ticks every second until it opens, then stops. */
export function useBingoSchedule(): { open: boolean; remainingMs: number } {
  const [now, setNow] = useState(nowMs);
  const open = isOpenAt(now);

  useEffect(() => {
    if (open) return;
    const timer = setInterval(() => setNow(nowMs()), 1000);
    return () => clearInterval(timer);
  }, [open]);

  return { open, remainingMs: Math.max(0, BINGO_OPENS_AT - now) };
}

import { useCallback, useEffect, useState } from 'react';
import { fetchRevealed, loadCachedRevealed } from './revealSwitch';

const POLL_INTERVAL_MS = 30_000;

/**
 * The shared reveal switch. Read when the page opens, every 30 seconds, and whenever the tab becomes visible
 * again, so the results show up on a player's device shortly after the admin presses the button.
 * When the switch cannot be read (offline), the last known value stays.
 */
export function useRevealed(): { revealed: boolean; refresh: () => Promise<void> } {
  const [revealed, setRevealed] = useState(loadCachedRevealed);

  const refresh = useCallback(
    () =>
      fetchRevealed()
        .then(setRevealed)
        .catch(() => {
          // keep the last known value
        }),
    [],
  );

  useEffect(() => {
    void refresh();
    const timer = setInterval(() => void refresh(), POLL_INTERVAL_MS);
    const onVisible = () => {
      if (document.visibilityState === 'visible') void refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refresh]);

  return { revealed, refresh };
}

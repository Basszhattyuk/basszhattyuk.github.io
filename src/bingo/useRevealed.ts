import { useCallback, useEffect, useState } from 'react';
import { fetchRevealed, loadCachedRevealed } from './revealSwitch';
import bingoData from '../assets/data/bingo.json';
import type { BingoData } from '../types/types';

const POLL_INTERVAL_MS = 30_000;
// revealAnswers in bingo.json is a second way to reveal for everybody (it needs a deployment)
const revealedInFile = (bingoData as BingoData).revealAnswers === true;

/**
 * Whether the answers are revealed: the shared switch (a gist, changed by the admin) or revealAnswers in
 * bingo.json. The switch is read when the page opens, every 30 seconds, and whenever the tab becomes visible
 * again, so the results show up on a player's device shortly after the admin presses the button.
 * When the switch cannot be read (offline), the last known value stays.
 */
export function useRevealed(): { revealed: boolean; refresh: () => Promise<void> } {
  const [switchRevealed, setRevealed] = useState(loadCachedRevealed);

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

  return { revealed: switchRevealed || revealedInFile, refresh };
}

import { useCallback, useEffect, useState } from 'react';
import { fetchSwitches, loadCachedSwitches, type Switches } from './revealSwitch';
import bingoData from '../assets/data/bingo.json';
import type { BingoData } from '../types/types';

const POLL_INTERVAL_MS = 30_000;
// revealAnswers in bingo.json is a second way to reveal for everybody (it needs a deployment)
const revealedInFile = (bingoData as BingoData).revealAnswers === true;

/**
 * The shared switches the admin controls. They are read when the page opens, every 30 seconds, and whenever the
 * tab becomes visible again, so a change shows up on a player's device shortly after the admin presses the button.
 * When they cannot be read (offline), the last known values stay.
 *
 * - revealed: the answers are announced (the switch, or revealAnswers in bingo.json)
 * - opened: the admin opened the game before its opening time
 * - switches: the raw values of the gist, for the admin panel that writes them back
 */
export function useSwitches(): {
  revealed: boolean;
  opened: boolean;
  switches: Switches;
  refresh: () => Promise<void>;
} {
  const [switches, setSwitches] = useState(loadCachedSwitches);

  const refresh = useCallback(
    () =>
      fetchSwitches()
        .then(setSwitches)
        .catch(() => {
          // keep the last known values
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

  return { revealed: switches.revealed || revealedInFile, opened: switches.opened, switches, refresh };
}

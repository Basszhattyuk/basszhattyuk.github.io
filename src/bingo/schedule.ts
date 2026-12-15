/**
 * When the bingo opens: 16 December 2026, 20:00 in Romania (Europe/Bucharest, UTC+2 in winter).
 * This uses the clock of the player's device, so it is not a security measure: someone who sets their
 * device clock forward can open the page early. The questions are in the public bundle anyway.
 */
export const BINGO_OPENS_AT = Date.parse('2026-12-16T20:00:00+02:00');

/** Written out for the "not open yet" message. */
export const BINGO_OPENS_LABEL = new Date(BINGO_OPENS_AT).toLocaleString('hu-HU', {
  timeZone: 'Europe/Bucharest',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export const nowMs = () => Date.now();

export function isOpenAt(now: number, opensAt: number = BINGO_OPENS_AT): boolean {
  return now >= opensAt;
}

/** "1 nap 3 óra 12 perc 05 mp" for a number of milliseconds. */
export function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const parts: string[] = [];
  if (days > 0) parts.push(`${days} nap`);
  if (days > 0 || hours > 0) parts.push(`${hours} óra`);
  parts.push(`${minutes} perc`);
  parts.push(`${String(seconds).padStart(2, '0')} mp`);
  return parts.join(' ');
}

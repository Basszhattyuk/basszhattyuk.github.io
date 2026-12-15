/**
 * The shared switches live in a secret GitHub gist with one file, reveal.json:
 * { "revealed": true | false, "opened": true | false }
 * - revealed: the correct answers are announced (players see the results).
 * - opened: the admin opened the game before its opening time.
 * Every player's browser reads it; the admin writes it with a GitHub token.
 * The gist id is not a secret worth protecting (the file only holds true and false).
 */
const GIST_OWNER = 'MARKUCI14';
const GIST_ID = 'f65e27c79c9c69e31f396fc92587c25a';
const FILE_NAME = 'reveal.json';

const RAW_URL = `https://gist.githubusercontent.com/${GIST_OWNER}/${GIST_ID}/raw/${FILE_NAME}`;
const API_URL = `https://api.github.com/gists/${GIST_ID}`;

const TOKEN_KEY = 'bingo-admin-token';
const CACHE_KEY = 'bingo-switches';

export interface Switches {
  revealed: boolean;
  opened: boolean;
}

export const NO_SWITCHES: Switches = { revealed: false, opened: false };

/** Reads the switches out of the text of reveal.json. Anything unexpected counts as "off". */
export function parseSwitches(text: string): Switches {
  try {
    const data: unknown = JSON.parse(text);
    if (typeof data !== 'object' || data === null) return NO_SWITCHES;
    const { revealed, opened } = data as { revealed?: unknown; opened?: unknown };
    return { revealed: revealed === true, opened: opened === true };
  } catch {
    return NO_SWITCHES;
  }
}

/** Reads the current switches. Throws when the gist cannot be reached. */
export async function fetchSwitches(): Promise<Switches> {
  // GitHub caches the raw file; a different query string each time skips part of that cache
  const response = await fetch(`${RAW_URL}?t=${Date.now()}`, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Reading the switches failed (${response.status})`);
  const switches = parseSwitches(await response.text());
  saveCachedSwitches(switches);
  return switches;
}

/** Changes the switches for everybody. Needs a GitHub token that is allowed to edit gists. */
export async function setSwitches(token: string, switches: Switches): Promise<void> {
  const response = await fetch(API_URL, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ files: { [FILE_NAME]: { content: JSON.stringify(switches) } } }),
  });
  if (response.status === 401 || response.status === 403 || response.status === 404) {
    throw new Error('A token nem jó, vagy nincs jogosultsága a gisthez (Gists: read and write).');
  }
  if (!response.ok) throw new Error(`Saving the switches failed (${response.status})`);
  saveCachedSwitches(switches);
}

/** The last values this browser saw, so the page does not flash the "off" state while loading. */
export function loadCachedSwitches(): Switches {
  try {
    return parseSwitches(localStorage.getItem(CACHE_KEY) ?? '');
  } catch {
    return NO_SWITCHES;
  }
}

function saveCachedSwitches(switches: Switches) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(switches));
  } catch {
    // storage may be blocked; the switches are simply read again on the next visit
  }
}

export function loadAdminToken(): string {
  try {
    return localStorage.getItem(TOKEN_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveAdminToken(token: string) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // storage may be blocked; the admin has to enter the token again
  }
}

export function clearAdminToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // nothing to clear
  }
}

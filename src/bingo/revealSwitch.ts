/**
 * The shared "answers are revealed" switch lives in a secret GitHub gist with one file, reveal.json:
 * { "revealed": true | false }. Every player's browser reads it; the admin writes it with a GitHub token.
 * The gist id is not a secret worth protecting (the file only says true or false).
 */
const GIST_OWNER = 'MARKUCI14';
const GIST_ID = 'f65e27c79c9c69e31f396fc92587c25a';
const FILE_NAME = 'reveal.json';

const RAW_URL = `https://gist.githubusercontent.com/${GIST_OWNER}/${GIST_ID}/raw/${FILE_NAME}`;
const API_URL = `https://api.github.com/gists/${GIST_ID}`;

const TOKEN_KEY = 'bingo-admin-token';
const CACHE_KEY = 'bingo-revealed';

/** Reads the switch out of the text of reveal.json. Anything unexpected counts as "not revealed". */
export function parseRevealed(text: string): boolean {
  try {
    const data: unknown = JSON.parse(text);
    return typeof data === 'object' && data !== null && (data as { revealed?: unknown }).revealed === true;
  } catch {
    return false;
  }
}

/** Reads the current value of the switch. Throws when the gist cannot be reached. */
export async function fetchRevealed(): Promise<boolean> {
  // GitHub caches the raw file for 5 minutes; a different query string each time skips that cache
  const response = await fetch(`${RAW_URL}?t=${Date.now()}`, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Reading the reveal switch failed (${response.status})`);
  const revealed = parseRevealed(await response.text());
  saveCachedRevealed(revealed);
  return revealed;
}

/** Changes the switch for everybody. Needs a GitHub token that is allowed to edit gists. */
export async function setRevealed(token: string, revealed: boolean): Promise<void> {
  const response = await fetch(API_URL, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ files: { [FILE_NAME]: { content: JSON.stringify({ revealed }) } } }),
  });
  if (response.status === 401 || response.status === 403 || response.status === 404) {
    throw new Error('A token nem jó, vagy nincs jogosultsága a gisthez (Gists: read and write).');
  }
  if (!response.ok) throw new Error(`Saving the reveal switch failed (${response.status})`);
  saveCachedRevealed(revealed);
}

/** The last value this browser saw, so the page does not flash the hidden state while loading. */
export function loadCachedRevealed(): boolean {
  try {
    return localStorage.getItem(CACHE_KEY) === '1';
  } catch {
    return false;
  }
}

function saveCachedRevealed(revealed: boolean) {
  try {
    localStorage.setItem(CACHE_KEY, revealed ? '1' : '0');
  } catch {
    // storage may be blocked; the switch is simply read again on the next visit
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

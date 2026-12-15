/**
 * The admin preview page asks for a password. Only the SHA-256 hash of "bingo-preview:<password>" is kept here,
 * so the password itself is not in the source. This is not strong protection: the check happens in the browser,
 * so anyone who edits the page can skip it, and a short password can be guessed offline from the hash.
 * It keeps casual visitors out. To change the password, see the "Preview password" section of docs/data-model.md.
 */
const PASSWORD_HASH = 'eb4364cc56814cfa26fd3947208150f9e674efe7f6ba0d2bb7ffa47336926e55';
const UNLOCKED_KEY = 'bingo-preview-unlocked';

export async function hashPreviewPassword(password: string): Promise<string> {
  if (!globalThis.crypto?.subtle) {
    throw new Error('A jelszó ellenőrzéséhez biztonságos kapcsolat (https) kell.');
  }
  const bytes = new TextEncoder().encode(`bingo-preview:${password}`);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export async function checkPreviewPassword(password: string): Promise<boolean> {
  return (await hashPreviewPassword(password)) === PASSWORD_HASH;
}

/** Unlocked only for this browser tab: closing the tab asks for the password again. */
export function isPreviewUnlocked(): boolean {
  try {
    return sessionStorage.getItem(UNLOCKED_KEY) === '1';
  } catch {
    return false;
  }
}

export function unlockPreview() {
  try {
    sessionStorage.setItem(UNLOCKED_KEY, '1');
  } catch {
    // storage may be blocked; the password is then asked again after every reload
  }
}

export function lockPreview() {
  try {
    sessionStorage.removeItem(UNLOCKED_KEY);
  } catch {
    // nothing to clear
  }
}

const STORAGE_KEY = 'bingo-admin';

/**
 * Opening the site with ?admin=<this value> turns admin mode on in that browser; ?admin=off turns it off.
 * This is NOT a security measure: the value is part of the public source and bundle. It only keeps the
 * admin button away from players who do not know the link. Change it here to invalidate the old link.
 */
const ADMIN_SECRET = '6ae916b21f29183c';

/** Reads the admin parameter of the address. Call once at startup, before the first render. */
export function applyAdminLink(search: string = window.location.search) {
  const value = new URLSearchParams(search).get('admin');
  if (value === null) return;
  try {
    if (value === ADMIN_SECRET) localStorage.setItem(STORAGE_KEY, '1');
    else if (value === 'off') localStorage.removeItem(STORAGE_KEY);
  } catch {
    // storage may be blocked; admin mode is then simply unavailable
  }
}

export function isAdminMode(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function leaveAdminMode() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // nothing to clear
  }
}

/**
 * GitHub Pages answers an unknown address such as /bingo-preview with public/404.html, which sends the visitor to
 * /?redirect=<original path>. This returns that original path so the app can restore it, or null when there is none.
 * Only paths of this site are accepted (they must start with a single "/").
 */
export function getRedirectTarget(search: string): string | null {
  const target = new URLSearchParams(search).get('redirect');
  if (target === null || !target.startsWith('/') || target.startsWith('//') || target.startsWith('/\\')) return null;
  return target;
}

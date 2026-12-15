# ADR-003: BrowserRouter with a 404.html redirect

Status: accepted

## Context

GitHub Pages has no server side routing, so a direct link to `/roadmap` returns the 404 page.

## Decision

Use `BrowserRouter` for clean URLs and keep `public/404.html`. It redirects to
`/?redirect=<path, query and hash>` (URL encoded). Before the first render, `src/main.tsx` reads that parameter
(`src/redirect.ts`) and puts the original address back with `history.replaceState`, so the router shows the page
that was asked for. Only paths of this site are accepted. Unknown paths inside the app render the main page
(`path="*"`).

## Consequences

- A direct link to a sub page answers with HTTP status 404 before the redirect. This is acceptable
  for users but not ideal for crawlers.
- Direct addresses work, including ones that are linked from nowhere (`/bingo-preview`) and ones with a query
  (`/?admin=...` still works because the admin link is read after the address is restored).
- The dev server and `npm run preview` do not go through `404.html`; there the router handles every address.
- Switching to `HashRouter` would avoid the redirect but would change every URL.

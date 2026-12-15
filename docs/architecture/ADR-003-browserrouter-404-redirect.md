# ADR-003: BrowserRouter with a 404.html redirect

Status: accepted

## Context

GitHub Pages has no server side routing, so a direct link to `/roadmap` returns the 404 page.

## Decision

Use `BrowserRouter` for clean URLs and keep `public/404.html`. It redirects to `/?redirect=<path>`,
which loads the app. Unknown paths inside the app render the main page (`path="*"`).

## Consequences

- A direct link to a sub page answers with HTTP status 404 before the redirect. This is acceptable
  for users but not ideal for crawlers.
- The `redirect` query parameter is not yet read by the app. Restoring the original path after the
  redirect is a possible improvement.
- Switching to `HashRouter` would avoid the redirect but would change every URL.

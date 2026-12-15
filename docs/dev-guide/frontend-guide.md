# Frontend guide

## Layout

`App.tsx` renders `Header`, the routes, then `Footer`. Pages render only their own content, inside a
centered `Box`/`Stack` (the main page uses `maxWidth: 800`).

## Responsive

Pages switch spacing and layout with
`useMediaQuery(theme.breakpoints.down('sm'))` and MUI responsive `sx` values
(for example `direction={{ xs: 'column', sm: 'row' }}`). Check every change at phone width.

## Components

- `BasszButton`: the styled MUI `Button` (brand red). It also works as a link: pass `component="a"` and `href`.
- `BackButton`: go back to the previous page.
- `KMDSZApp`: App Store and Google Play badges.

## Navigation

Use `useNavigate()` for in app navigation and a plain `href` with `target="_blank"` and
`rel="noopener noreferrer"` for external links.

## Assets and data

Images live in `src/assets` and the JSON content in `src/assets/data`; both are imported as modules (Vite hashes the file names).
Files in `public/` are served as is and must be referenced by absolute path (`/icons/...`).

## TypeScript rules that bite

`strict`, `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax` (use `import type` or
`type` imports for types) and `erasableSyntaxOnly` (no `enum`s or parameter properties).

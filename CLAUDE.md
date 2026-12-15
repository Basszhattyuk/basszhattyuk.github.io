# CLAUDE.md

Website of the BasszHattyúk team. React 19 + TypeScript + Vite 7 + MUI 7 + React Router 7. No backend.
Start with `README.md`, then `docs/README.md`.

## Commands

- `npm ci` install, `npm run dev` dev server
- `npm run lint` ESLint (includes Prettier rules), `npm run build` type check and production build
- Run lint and build before every commit. CI runs the same.

## Structure

- `src/pages` one component per route, routes are registered in `src/App.tsx`
- `src/components` shared UI, `src/types/types.ts` shared types
- `src/assets/data/` changing content as JSON (contacts, locations, members, bingo, `merch/` sizes and prices), see `docs/data-model.md`
- `public/404.html` is the GitHub Pages fallback for client side routes, do not remove it

## Conventions

- Prettier through ESLint: 2 spaces, single quotes, semicolons, trailing commas, width 120
- Default export, file name equal to the component name
- Route paths are lowercase Hungarian (`/elerhetosegek`). User facing text is Hungarian, code and docs are English
- Disable unfinished pages by commenting out the route and the menu button, do not delete them
- Strict TypeScript: no unused locals or parameters, `import type` for types, no enums

## Workflow

- Branch from `dev` as `feature/<issue>-<name>` or `fix/<name>`, PR into `dev`, link the issue
- `dev` is merged into `main` to release. Every push to `main` is deployed to GitHub Pages
  (`.github/workflows/github-ci.yml`), so never push a broken state to `main`
- Use the issue and PR templates in `.github`
- Update `docs/` when behavior, structure or workflow changes

## Rules for Claude

- Do not add `Co-Authored-By` or "Generated with Claude" lines to commits or PRs
- Do not push to `main`, merge PRs or change repository settings unless asked
- Keep changes small and focused on the issue

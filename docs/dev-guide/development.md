# Development guide

## Tech stack

- React 19 + TypeScript (strict, project references: `tsconfig.app.json`, `tsconfig.node.json`)
- Vite 7 (`base: '/'`, the site is served from the root of `basszhattyuk.github.io`)
- MUI 7 with Emotion for components and styling
- React Router 7 (`BrowserRouter`)
- Leaflet / react-leaflet for the roadmap map
- ESLint 9 (typescript-eslint, react-hooks, react-refresh) with Prettier running as an ESLint rule

## Folder structure

```
src/
  main.tsx          entry point
  App.tsx           router and the page layout (Header, routes, Footer)
  pages/            one component per route
  components/       shared UI (Header, Footer, BasszButton, BackButton, KMDSZApp)
  types/types.ts    shared TypeScript interfaces for the JSON data
  assets/           index.css, images, badges and the JSON content files
public/             static files copied as is (404.html, icons)
manifest.json       web app manifest
docs/               documentation
.github/            workflows, issue templates, PR template
CLAUDE.md           context for Claude Code
```

Page content that changes often (contacts, locations, prices, sizes) lives in
`src/assets/*.json`, typed by `src/types/types.ts`. Prefer editing the JSON over editing the component.

## Conventions

- Formatting is enforced by Prettier through ESLint (`.prettierrc.yml`): 2 spaces, single quotes,
  semicolons, trailing commas, line width 120. `.editorconfig` sets LF line endings and UTF-8.
  A formatting problem is a lint error, so `npm run lint` must be clean.
- One component per file, default export, file name equal to the component name (`ContactPage.tsx`).
- Pages go in `src/pages` and are registered in the `<Routes>` in `src/App.tsx`.
  Route paths are lowercase and mostly Hungarian (`/elerhetosegek`, `/szabalyzatok`), keep that style.
- Reusable UI goes in `src/components`. Use MUI components and the `sx` prop, and check mobile
  layouts (`useMediaQuery(theme.breakpoints.down('sm'))` is used across the pages).
- Share data shapes through `src/types/types.ts` instead of repeating inline types.
- Unfinished pages are disabled by commenting out the route and the menu button, not by deleting the file.
- User facing text is Hungarian. Code, commits, issues and docs are English.

## Branch and PR workflow

- `main` is the released site. Every push to `main` is deployed.
- `dev` is the integration branch.
- Work happens on a branch created from `dev`, for example `feature/5-docs-and-templates` or
  `fix/roadmap-map-marker`. Put the issue number in the branch name.
- Open a pull request into `dev` and fill in the PR template. Link the issue (`Closes #N`).
- Release by opening a pull request from `dev` into `main`. Merging it starts the deployment.
- Commit messages: short imperative summary, for example `ci: build and deploy from main`
  (`feat:`, `fix:`, `docs:`, `ci:`, `chore:` prefixes are welcome).

## CI and deployment

`.github/workflows/github-ci.yml` is the pipeline that matters.

1. **check** (pull requests to `main` and pushes to `main`): `npm ci`, `npx eslint .`, `npm run build`
   (which also runs `tsc -b`).
2. **deploy** (pushes to `main` only, after `check` is green): publishes `dist/` to GitHub Pages with
   `actions/deploy-pages`. Deployments never run in parallel.

A failing lint, type check or build blocks the deployment. The Pages source must stay on
"GitHub Actions" (Settings, Pages).

`.gitlab-ci.yml` only runs ESLint and `tsc` on GitLab. It does not build or deploy. GitHub Actions
is the source of truth.

Client side routes work on GitHub Pages through `public/404.html`: it redirects unknown paths to
`/?redirect=<path>`.

## Troubleshooting

- `npm run build` fails on Node older than 20.19: Vite 7 needs `^20.19.0` or `>=22.12.0`.
- Lint fails only on formatting: run `npx prettier --write <file>` or fix with `npx eslint . --fix`.

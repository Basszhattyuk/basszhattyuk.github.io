# BasszHattyúk

Website of the BasszHattyúk team: roadmap, rules, contacts, registration and more.
Live site: <https://basszhattyuk.github.io/>

Built with React 19, TypeScript, Vite 7, MUI 7 and React Router 7 (maps with Leaflet).

## Getting started

Requirements: Node.js `^20.19.0` or `>=22.12.0` (CI uses Node 22) and npm.

```bash
npm ci          # install dependencies from package-lock.json
npm run dev     # dev server with hot reload (reachable on the local network)
```

| Command           | What it does                                          |
| ----------------- | ----------------------------------------------------- |
| `npm run dev`     | Start the Vite dev server                             |
| `npm run lint`    | ESLint (includes the Prettier rules)                  |
| `npm run build`   | Type check (`tsc -b`) and production build to `dist/` |
| `npm run preview` | Serve the production build locally                    |

Before opening a pull request run `npm run lint` and `npm run build`; CI runs the same checks.

## Deployment

Merging into `main` deploys the site to GitHub Pages automatically, after the checks pass.
There is nothing to deploy by hand. Details: [docs/dev-guide/development.md](docs/dev-guide/development.md#ci-and-deployment).

## Documentation

See [docs/README.md](docs/README.md): features, data model, development and frontend guides, design palette and architecture decisions. Context for Claude Code is in [CLAUDE.md](CLAUDE.md).

## Contributing

1. Open an issue with the bug or feature template.
2. Branch from `dev`, make the change, open a pull request (the template guides you).
3. After review the change is merged into `dev`; `dev` is merged into `main` to release.

# ADR-002: Deploy to GitHub Pages from GitHub Actions

Status: accepted (issue #4)

## Context

Deployment used to be a manual `gh-pages -d dist` push from a developer machine, which depended on
one person and skipped the CI checks.

## Decision

`.github/workflows/github-ci.yml` runs lint and build on every pull request to `main` and every push
to `main`. A `deploy` job publishes `dist/` with `actions/deploy-pages`, only on push to `main` and only
after the check job succeeded. The Pages source is set to "GitHub Actions". The `gh-pages` dependency
and scripts were removed.

## Consequences

- Merging into `main` is the release. Do not merge a broken state into `main`.
- A failing check blocks the deployment.
- The site root is `basszhattyuk.github.io`, so Vite `base` stays `/`.
- `.gitlab-ci.yml` only checks; it does not deploy.

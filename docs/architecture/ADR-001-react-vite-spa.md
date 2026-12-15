# ADR-001: React, TypeScript and Vite single page app

Status: accepted

## Context

The site is a small, mostly static information site (menu, roadmap map, rules, contacts, links to
external forms). It has no backend and no user accounts.

## Decision

Build a single page application with React 19, TypeScript (strict) and Vite 7. Use MUI for
components and React Router for navigation. No server side rendering and no backend.

## Consequences

- Anything that needs secrets or persistent storage has to use an external service (for example the
  Google Form for registration).
- The build is plain static files in `dist/`, which suits static hosting.
- Type checking is part of the build (`tsc -b`).

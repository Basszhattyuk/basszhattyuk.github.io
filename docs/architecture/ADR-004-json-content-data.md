# ADR-004: Changing content lives in JSON files

Status: accepted

## Context

Contacts, locations, prices and size tables change between events and are edited by people who
should not need to touch component code.

## Decision

Keep this content in `src/assets/*.json`, imported by the pages and typed in `src/types/types.ts`.
See [data-model.md](../data-model.md).

## Consequences

- A content change is a data edit and goes through the same PR and CI flow.
- Shapes are checked only at compile time by the TypeScript interfaces, not validated at runtime.

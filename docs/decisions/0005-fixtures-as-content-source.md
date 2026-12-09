# 0005. Fixtures as a first-class content source

- Status: Accepted
- Date: 2026-12-08

## Context

Demos and CI must not depend on the network, a Sanity login, or whatever an editor last published.

## Decision

`apps/web/fixtures/<brand>/` holds JSON shaped like Sanity documents. With `USE_FIXTURES=true`, a resolver mimics the GROQ projections. Both sources are validated by the same zod schemas at build time.

The two paths are kept honest by tests:

- `pnpm test` runs the real GROQ query (groq-js) against the seed generated from the fixtures and asserts it equals the fixture resolver's output.
- `pnpm seed:build` turns the fixtures into the Sanity import file, so the dataset and the fixtures start identical.

## Consequences

- CI, e2e, visual and Lighthouse runs are deterministic.
- Fixtures are a second copy of content that must be updated with schema changes (the `new-block` and `schema-migration` skills include that step).

## Would change if

Content grows beyond a demo set. Then fixtures would be a curated subset for tests, not a mirror.

# 0007. Compile-time contract between GROQ projections and zod schemas

- Status: Accepted
- Date: 2026-12-09

## Context

Three descriptions of the same block must agree: the Sanity schema, the GROQ projection, and the zod schema the components rely on. Drift shows up as a runtime error at build time, or worse, as a silently missing field.

## Decision

- Sanity TypeGen generates result types for every `defineQuery`.
- `lib/sanity/contract.ts` asserts, per block, that the query's keys equal the zod schema's keys. A missing or extra field fails `pnpm typecheck`.
- `query.test.ts` checks the values: the GROQ query on the seed equals the fixture resolver.

## Consequences

- Adding a block field means touching schema, query and zod. The compiler lists what's left.
- `sanity.types.ts` must only change through `pnpm typegen` (a Claude hook blocks hand edits).

## Would change if

We dropped zod and used TypeGen types directly in components. That's simpler, but loses the fixture path and runtime validation.

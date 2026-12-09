---
name: new-block
description: Scaffold a new page-builder block end to end (Sanity schema, block preview, GROQ fragment, Astro component, fixtures for all three brands, registration, tests). Use when asked to add, create or scaffold a block or section type.
---

# New block

Inputs to confirm before writing code (ask if missing): block name, fields, intended layout, whether it needs client JS (default: no).
Naming: camelCase for the schema type (`pricingTable`), kebab-case for the folder (`pricing-table`), PascalCase for the component (`PricingTable`).

Start in plan mode and list the files below in the plan. Adding a block touches all of them; missing one breaks the build or a test, on purpose.

1. **Shared model** `packages/content-model/src/index.ts`: add the name to `BLOCK_TYPES`, plus any option lists and `LIMITS` the block needs. Constrained choices only (`tone: default | inverted`), never free colors or sizes.
2. **Studio schema** `apps/studio/schemaTypes/blocks/<camel>.ts`:
   - Copy the shape of an existing block (`blocks/cta.ts`): `groups: blockGroups`, fields in group `content`, `blockSettingsField` last, a `preview` that shows the heading and "Hidden ·" when hidden.
   - Validate required fields and max lengths from `LIMITS`. Images use `imageWithAlt`. Reusable content is a reference with `options: { filter: sameBrand }`.
   - Register it in `schemaTypes/index.ts` (`blockTypes`). The page's `blocks[]` picks it up from `BLOCK_TYPES`.
3. **Block preview** `apps/studio/static/block-previews/<camel>.svg`: 600×400 neutral-gray wireframe, same style as the others.
4. **GROQ fragment** `apps/web/src/components/blocks/<kebab>/<kebab>.query.ts`: `_type == "<camel>" => { ... }`. Use `linkFragment` / `imageFragment` from `lib/sanity/fragments.ts` with **relative imports** (TypeGen does not resolve `@/`). Add it to `blocks[]{...}` in `lib/sanity/queries.ts`.
5. **Content schema** `apps/web/src/lib/content/schema.ts`: add a zod schema with `block("<camel>", {...})`, add it to `pageBlockSchema`, export its type.
6. **Types** `pnpm typegen`. Never edit `sanity.types.ts` by hand (a hook blocks it). `pnpm typecheck` now fails in `lib/sanity/contract.ts` until query fields and schema fields match: fix whichever side is wrong and add the block to `blockFieldsMatch`.
7. **Component** `apps/web/src/components/blocks/<kebab>/<Pascal>.astro` + `index.ts`:
   - Wrap in `BlockSection` (settings, `blockType`, `labelledBy`), use `Container`, `BlockHeader` and `components/ui/*`.
   - Token classes only (`bg-primary`, `gap-grid`, `py-section`, `text-h2`). No hex, no brand conditionals: brand differences go in `styles/brands/*.css` as tokens.
   - Layout with container queries (`@4xl:`), not viewport breakpoints, so it works in `/lab/blocks` columns.
   - Images: `width`/`height` always; `loading="eager"` + `fetchpriority="high"` only if it can be the LCP element.
   - No client JS unless genuinely interactive; if so, use a bejamas/ui component that already handles it and say why in a comment.
8. **Renderer** `apps/web/src/components/BlockRenderer.astro`: add a `case`. The `never` check fails typecheck if you forget.
9. **Fixtures**: add an example to a page in each brand under `apps/web/fixtures/<brand>/pages/`, with brand-appropriate fictional copy and `_key`s.
10. **Verify**:
    - `pnpm typecheck && pnpm lint && pnpm test && pnpm test:e2e`
    - `pnpm test` proves the GROQ fragment returns the fixture content.
    - Open `/lab/blocks/#lab-<camel>` and check all three brands at desktop and mobile widths.
11. **Report**: list every file created or changed, test results (including failures), and anything left for the human (e.g. "add the block to pages in the Studio"; `seed:import` without `--replace` won't touch existing pages).

# AI journal

One entry per session: what was asked, what changed in the plan, what the AI got right, and where a human (or a test) had to step in.

## 2026-12-09: Phase 1, offline site on fixtures

- **Asked:** build Phase 1 from the README: monorepo, Astro + Tailwind v4 + bejamas/ui, three brand themes, the seven blocks, fixtures, `/lab` pages and Playwright + axe tests. No Sanity yet.
- **Decisions made up front (by me):** fixtures first, SVG placeholder art, fonts through Astro's Fonts API (Fontsource provider, self-hosted), one commit per phase, Cloudflare (via GitHub) for hosting later.
- **Plan changes during the session:**
  - The current versions differ from what the README assumed: Astro 7 (Vite 8, Node ≥ 22.12) and TypeScript 7. `@astrojs/check` only supports TypeScript ≤ 6, so the repo pins TypeScript 6.
  - bejamas/ui's `init` was tried in a scratch project first, then its output (components, `components.json`, `cn()`, theme wiring) was copied in, so nothing was generated blind into the repo.
  - GROQ fragments are deferred to Phase 2, together with the schemas they query. Writing them without a schema would be guessing.
  - The block grids first used viewport breakpoints (`lg:`). In `/lab/blocks` they were cramped inside narrow columns, which a screenshot showed. They now use container queries (`@4xl:`), as the README intended.
- **What it got right:** the token layers. Brand files only set variables, layout density is tokenized (`--grid-cols-desktop`, `--section-spacing`, `--type-scale-ratio`), and a test proves Volt renders 4 columns where Northwind and Fern render 3 from the same component.
- **What tests and tools caught:**
  - axe flagged the horizontally scrolling token table on mobile (`scrollable-region-focusable`). Fixed with a focusable, labelled region.
  - `astro check` caught a font variable typed as `string`. Brand fonts are now typed from the Fonts API config, so a typo fails the build.
  - The fixture resolver treated the site settings' brand reference as a broken link. The build failed loudly instead of rendering wrong content.
  - Astro 7's `preview` uses a lock file, and a stale preview from an aborted run blocked Playwright. The config now passes `--ignore-lock`.
- **Guardrails added:** an ESLint rule that rejects hex colors in components, layouts and pages, and `pnpm check:contrast`, which checks WCAG AA for every semantic color pair in every brand.
- **Rule added to CLAUDE.md:** none.
- **Results:** `pnpm typecheck` ✓, `pnpm lint` ✓, `pnpm test:e2e` ✓ (48 passed, 2 desktop-only checks skipped on mobile), contrast ✓. JS: 0 KB on the landing page, about 5 KB gzipped on brand pages (accordion).

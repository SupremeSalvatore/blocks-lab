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

## 2026-12-09: Phase 2, Sanity Studio and the typed content pipeline

- **Asked:** start Phase 2 with Sanity project `f24dw9q3`, dataset `production`.
- **Plan changes during the session:**
  - The Studio was scaffolded by hand instead of with `npm create sanity`, because the CLI needs an interactive login. The CLI's own `clean` template was read first, so the setup matches Sanity 7.
  - The versions are new again: Sanity 7.0 (released the day before), which needs Node ≥ 22.21. `.nvmrc` and `engines` were bumped.
  - Constants both sides need (block types, icon list, spacing options, max lengths) moved into a small `@block-lab/content-model` package, so the Studio and the web app cannot disagree about them.
  - `.env.example` files were not created, because CLAUDE.md says never to touch `.env*`. The project ID and dataset are public, so they are committed defaults with env overrides.
- **What it got right:** the schema follows the README's modeling principles (constrained options, references for links and testimonials, required alt text, max lengths), and the desk structure groups content by brand with "create" pre-filling the brand.
- **What tools and tests caught:**
  - `@sanity/icons` moved every icon to its own entry point. The typecheck error named the new import path.
  - TypeGen did not resolve the `@/` alias in query files. They now use relative imports.
  - A new offline test runs the real GROQ query against the seed data with `groq-js` and compares the result with the fixtures. It found two mismatches on its first run: second-level nav links had no `children` array, and fixture IDs used dots. Dots make documents private in Sanity, so public reads would have silently returned nothing. Fixtures now use dashes.
  - A compile-time contract (`lib/sanity/contract.ts`) checks that every block's GROQ projection has the same fields as the content schema. It was verified by deleting a field and watching typecheck fail.
- **Not done yet:** importing the seed into the dataset. That needs `sanity login` and writes to the dataset, so it waits for the user.
- **Rule added to CLAUDE.md:** none.
- **Results:** `pnpm typecheck` ✓, `pnpm lint` ✓, `pnpm test` ✓ (3), `pnpm test:e2e` ✓ (48 passed, 2 skipped), Studio build ✓. A plain `pnpm build` against Sanity fails on purpose until the dataset is seeded, with a message that says so.

### Follow-up: seeding the dataset

- The user ran `sanity login` in the terminal. A Studio sign-in in the browser does not log in the CLI. I imported the seed with their go-ahead: 24 documents and 14 images.
- **Caught by a real build:** the first build against the seeded dataset still saw no content for one brand. The client used the API CDN (`useCdn: true`), which kept serving the empty answer cached from a build before the import. In production this means a webhook-triggered rebuild right after a publish could ship stale content. Builds now read from the live API (`useCdn: false`). The model's first choice ("static build, so the CDN is fine") sounded right and was wrong. The real build proved it.
- `USE_FIXTURES=false pnpm test:e2e` now runs the whole e2e + axe suite against live Sanity content: 48 passed.

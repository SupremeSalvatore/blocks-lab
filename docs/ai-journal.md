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

## 2026-12-09: Phase 3, Claude setup, CI, Cloudflare

**Goal:** guardrails that don't depend on the AI remembering rules, CI with real budgets, and a deploy path to Cloudflare.

**Done**

- `.claude/`:
  - `settings.json` with deny rules (`.env*`, `git push`, deploys) and ask rules (dataset writes, applying migrations).
  - Three hooks: block edits to `.env*`/`sanity.types.ts`, format after edits, typecheck before Claude stops.
  - Four skills (`new-block`, `new-brand`, `perf-audit`, `schema-migration`), two agents (`reviewer`, `a11y-auditor`), and `/ship-check`.
- Budgets: `pnpm check:js` (15 KB gzipped per page, flags third-party scripts) and Lighthouse CI (`lighthouserc.json`: perf ≥ 0.95, a11y = 1, LCP ≤ 2.5 s, CLS ≤ 0.1, TBT ≤ 150 ms, median of 3 mobile runs per brand).
- `pnpm test:visual`: 21 screenshot baselines (7 blocks × 3 brands) from `/lab/blocks`. Baselines are per-OS, so this stays local, not in CI.
- GitHub Actions: `ci.yml` (typecheck, lint, unit, contrast, build, JS budget, e2e + axe) and `lighthouse.yml`.
- Cloudflare: assets-only Worker (`wrangler.jsonc`), `_headers` with immutable `/_astro/*`, a real `404.astro`, and `docs/deployment.md` for the dashboard steps + Sanity webhook. Seven ADRs and `docs/content-model.md`.

**Verified, not assumed**

- Hooks tested with sample inputs (blocked/allowed exit codes).
- Lighthouse run locally: median perf 1.0, a11y 1.0, LCP 0.75–1.65 s, CLS 0, TBT 0 on all brands. A deliberately impossible LCP budget exits 1, so the gate really fails.
- `wrangler dev` (local workerd): routes 200, `/volt/about` → 307 to `/volt/about/`, unknown path → 404 page with status 404, `immutable` on `/_astro/*`.

**Where the first draft was wrong**

- **Action versions:** the docs examples said `actions/checkout@v6`; the release tags say v7 (checkout, setup-node, upload-artifact). I checked tags instead of trusting examples.
- **Lighthouse 13 audit IDs:** the perf-audit skill named `largest-contentful-paint-element` and `render-blocking-resources`. Lighthouse 13 replaced them with `lcp-breakdown-insight` / `render-blocking-insight`. Fixed by listing the audit IDs from a real report.
- **Lighthouse script budget:** `resource-summary:script:size` was dropped in favor of `pnpm check:js`. It measures exactly the README's budget (gzipped, per page, inline + external), which Lighthouse's transfer size doesn't.
- **Cold-run noise:** one of nine runs showed TBT 724 ms (perf 0.82). `median-run` aggregation is why that doesn't flake CI; the default `optimistic` would hide real regressions instead.
- **pnpm 12** refused wrangler's install scripts until `esbuild` and `workerd` were approved (`allowBuilds`).

**Not verified (needs the human)**

- The first Workers Build (pnpm version in Cloudflare's build image), the deploy hook, and the Sanity webhook: dashboard steps in `docs/deployment.md`.
- The GitHub workflows have only run locally step by step, not on GitHub.

### Follow-up: first CI run on GitHub

- Both workflows failed in under a second: `Node.js v22.21.0 is not supported by Astro! ... ">=22.23.4"`. `.nvmrc` pinned 22.21.0 (Sanity's minimum), but Astro 7.4.14 raised its own floor. Locally everything had run on Node 26, so the pin was never exercised. "All checks pass locally" was true, and it still wasn't evidence for CI.
- Fix: `.nvmrc` → `24` (current LTS, also Cloudflare Workers Builds' default), `engines.node` → `>=22.23.4`.
- Lesson: when a pin exists, test with the pinned version, or let CI be the first real run and say so.

### Follow-up: going live safely

- Live at https://blocks-lab.milosposkuricakg.workers.dev. Linked in the README; `site` in `astro.config.mjs` now points there (canonical URLs used a placeholder domain until now).
- Worker name aligned with Cloudflare (`blocks-lab`); the dashboard name won over the config.
- **Risk found while explaining the workflow, not by a test:** `seed:import` re-imported every brand with `--replace`. Adding a fourth brand the documented way would have silently reverted every Studio edit on the other three. It now requires `--brand <slug>` (or `--all`) and defaults to `--missing`; `--replace` must be asked for.
- `main` is protected: PR required, CI + Lighthouse must be green, admins included. Cloudflare deploys `main`, so only green code ships. Content publishes stay outside git.
- The user asked whether the live site's URL needs a Sanity CORS entry. It doesn't: only the browser-side Studio calls the API. Documented in `docs/deployment.md`.

### Follow-up: cleanup before showing the repo

- An independent audit compared every README claim with the code and found about 40 mismatches. The README had been written as a spec before the code: AVIF/WebP images (they're SVG), a Presentation tool (not installed), a header switcher that re-skins live (it's links; the footer bar re-skins), Tailwind v3 syntax, a Storybook "story" step, template placeholders, 5 of 7 ADRs. All corrected against the code, with real excerpts.
- **Real bug:** `USE_FIXTURES=true pnpm dev` ignored the flag, because Turborepo's strict env mode only passed it to `build`. Proven with a dev server pointed at a non-existent Sanity project: 500 before the fix, 200 after. The first measurement was wrong too: a server from the first run was still alive and answered both tests. Checking which process actually held the port caught it.
- Removed unused bejamas/ui parts (Badge, 4 Avatar and 3 Card sub-parts) and the unused `@sanity/image-url`. `pagePath` moved from the fixtures module to `lib/routes.ts`. Fixed the bejamas `components.json` CSS path.
- The visual baselines still match, so the cleanup changed nothing visible.
- Repo: auto-merge on, merged branches deleted automatically.

### Follow-up: the first real publish test

- The user renamed "Fern Health" to "Ferns Health" in the Studio. The webhook fired and the build deployed, but the site didn't change. Cloudflare's log said "No updated asset files": the HTML was identical.
- Cause: the build never read the brand document. Display names were hard-coded in `lib/brands.ts`; the brand's logo and default SEO fields were also ignored. Editors could change three fields with no effect. No test could catch it, because fixtures and code agreed with each other. Only a real edit in the CMS exposed it.
- Fix: the query fetches the brand document, and the name is validated (zod), contract-checked against GROQ, covered by the offline query test, and read via `getBrandName(s)` everywhere it's shown. `name` was removed from the code registry, so the compiler found every place that used it. The unused logo and default SEO fields were removed from the schema (no brand had values, so no migration).
- Found on the way: `pnpm typegen` failed on its second run because the Sanity CLI no longer overwrites `schema.json`. CI never saw it, because it always starts clean. Added `--force`.
- The user also tried to unpublish the brand. Sanity warns about the 7 referencing documents but allows it ("Unpublish anyway"), which corrected my claim that it would be blocked. Deferred: the user wants to test it on a new brand.

### Follow-up: faster checks, one-command shipping

- Measured before changing anything (PR #3): Lighthouse took about 2.4 min, 113 s of it running 3 brands × 3 runs in sequence; CI took about 1.6 min, 27 s of it downloading the Playwright browser. Both workflows then ran **again** on `main` after the merge, which was redundant: branch protection only merges green PRs that are up to date with `main`.
- Changes: checks run on PRs only (plus a manual button). Lighthouse runs one machine per brand in parallel, with a summary job that keeps the required check name. The Playwright browser is cached.
- Kept 3 runs per brand on purpose. A single local run of `/volt/` failed the budget on a cold-start TBT spike, which is the outlier the median exists for.
- `pnpm ship` pushes, opens the PR, enables auto-merge, waits for green and returns to `main`. Running it myself was refused by the permission classifier. That was correct: I wanted to test its "dirty tree" guard, but the script can push. It's now on the deny list along with `gh pr merge`. Syntax-checked only; its first real run is the user's.
- **First run of the parallel Lighthouse failed** (PR #4): Volt and Fern went over the TBT budget (Fern's median was 208 ms against 150). Each brand now starts on a cold machine, and with 3 runs, two slow cold-start runs decide the median. Fix: 5 runs per brand. The budget is unchanged. The ship guard did its job: nothing merged.
- **Older bug found while investigating:** Lighthouse reports were never uploaded. `upload-artifact` skips hidden paths and `.lighthouseci/` starts with a dot. That was the "No files were found" warning on the very first CI run. Fixed with `include-hidden-files: true`.
- **Second run green** (PR #4 merged by itself): Lighthouse took about 1.5 min with three machines in parallel, down from about 2.4. The uploaded reports confirm the cold-start theory: on every machine only run 1 is slow (TBT 579 / 415 / 0 ms), and runs 2–5 are 0 ms. **To watch:** Northwind's LCP is about 2.03 s on CI hardware against a 2.5 s budget (Volt 1.6 s, Fern 0.76 s); a good first job for the `perf-audit` skill.
- **`pnpm ship` race:** it asked for checks right after the push, before GitHub had registered them, and read "no checks reported" as a failure. Auto-merge stayed on, so nothing was lost. Fixed: it now waits until checks exist for the pushed commit. The deny rule even blocks `bash -n` on the script; kept as is.

### Follow-up: a fourth brand, the first dark one

- **Asked:** add one more brand with the `new-brand` skill, unlike the existing three. Chose **Nightjar Records** (fictional vinyl label): near-black violet background, hot coral primary, Bricolage Grotesque + IBM Plex Sans, square corners, airy density. All three existing brands are light, so a dark theme tests the token system hardest.
- **No component changed.** Tokens, fonts, registry, fixtures and art only. The brand file also sets `color-scheme: dark` so native scrollbars and form controls follow. Contrast: every pair passes AA (lowest 7.19, primary-foreground on primary).
- **Found on the way:** the shared partner logos are `#4a4a4a`, nearly invisible on a dark background. Fixed in content, not code: Nightjar's fixtures point at light copies in `images/nightjar/logos/`.
- Hard-coded "three brands" lists that the skill didn't mention: the landing page heading/title (now counts `brandList`), the Lighthouse CI matrix and `lighthouserc.json` URLs, README, and "all three brands" wording in CLAUDE.md, a skill and two agents. The skill should list the Lighthouse files; noted for later.
- Visual baselines: 7 new Nightjar shots. Six existing featureGrid/stats shots moved by 1px vertically (a fourth `/lab/blocks` column changes the row's sub-pixel layout; widths unchanged) and were refreshed.
- e2e: the first run had 4 failures that were Playwright trace-file I/O errors (ENOENT on trace zips), not assertions. Two reruns: 60 passed, 2 skipped. Lighthouse not run locally; CI runs it per brand.
- **Not done:** Sanity content for `nightjar`. The production build fails without it, so `seed:import --brand nightjar` must run before merging (writes to the dataset, needs the user's OK).
- **First ship failed Lighthouse** (PR #5): Nightjar's mobile CLS was 0.104 against a 0.1 budget, in all 5 runs, on Linux CI only (0 on macOS, with or without throttling). The hero image moved after the late, non-preloaded IBM Plex Sans files swapped in. Couldn't reproduce locally, so the body font was switched to Inter (already used by Volt and Northwind, which pass on CI). Heading stays Bricolage Grotesque. Verified by the next CI run, not locally.

### Follow-up: a Live switch per brand

- **Asked:** a way to take a whole brand offline. Unpublishing the brand document failed: its 7 documents still reference it (strong references). Even if it had worked, the build would have failed, because the code still lists the brand and a brand without content fails the build on purpose.
- **Built:** a **Live** boolean on the brand document (default on). The query projects `coalesce(live, true)`, so existing brand documents count as on and need no migration (nothing becomes invalid). `getLiveBrands()` in `lib/content.ts` is the one list that routes, the landing page, the brand switcher, the re-skin bar and both lab pages use. A brand that's off gets no pages (404). Fonts and the Volt-styled shell pages are unchanged.
- **Tests:** the real GROQ query runs against the seed with `live` missing, true and false (groq-js); unit tests for `keepLive`; e2e routes skip fixture brands with `"live": false`.
- **Verified by hand:** with Nightjar's fixture set to off, the build had 10 pages instead of 12, `/nightjar/` returned 404, and the landing page said "3 brands". Neither switcher showed Nightjar. The fixture was reverted. The visual baselines still match.
- **Not done:** flipping the switch in the real Studio. The field appears in the local Studio (`pnpm dev`) once this is merged, and in a hosted Studio after `sanity deploy`.

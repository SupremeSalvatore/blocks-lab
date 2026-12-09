# Block Lab

> One content model. Three brands. Zero duplicated components.
> A small, honest demo of how a multi-brand marketing site can be built with **Astro**, **Sanity**, **Tailwind v4** and **bejamas/ui**, and how it was built with **Claude Code** as a pair programmer.

Block Lab is a showcase project, not a product. It answers three questions in working code:

1. **Content modeling:** How do you design a page-builder schema that editors can still live with in two years?
2. **Multi-brand design systems:** How do you share components across brands with different colors, fonts, radius _and_ layout density, without forking a single component?
3. **Performance:** How do you keep LCP, CLS and INP green by default instead of fixing them later?

And a fourth one, about process:

4. **AI-assisted development:** What does a real, reviewed, guard-railed AI workflow look like? (See [Built with Claude Code](#built-with-claude-code).)

All brands in this project are fictional. No client code, content or assets are used.

**Live demo:** [blocks-lab.milosposkuricakg.workers.dev](https://blocks-lab.milosposkuricakg.workers.dev/)

| Page                      | Link                                                                                                                                                  |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Brand picker              | [/](https://blocks-lab.milosposkuricakg.workers.dev/)                                                                                                 |
| Northwind Coffee          | [/northwind/](https://blocks-lab.milosposkuricakg.workers.dev/northwind/) · [about](https://blocks-lab.milosposkuricakg.workers.dev/northwind/about/) |
| Volt Fintech              | [/volt/](https://blocks-lab.milosposkuricakg.workers.dev/volt/) · [about](https://blocks-lab.milosposkuricakg.workers.dev/volt/about/)                |
| Fern Health               | [/fern/](https://blocks-lab.milosposkuricakg.workers.dev/fern/) · [about](https://blocks-lab.milosposkuricakg.workers.dev/fern/about/)                |
| Every block × every brand | [/lab/blocks](https://blocks-lab.milosposkuricakg.workers.dev/lab/blocks/)                                                                            |
| Tokens side by side       | [/lab/tokens](https://blocks-lab.milosposkuricakg.workers.dev/lab/tokens/)                                                                            |

Content comes from Sanity; publishing in the Studio rebuilds the site in about a minute. See [docs/deployment.md](docs/deployment.md).

---

## Table of contents

- [Demo brands](#demo-brands)
- [Tech stack](#tech-stack)
- [Architecture at a glance](#architecture-at-a-glance)
- [Folder structure](#folder-structure)
- [Content model](#content-model)
- [Multi-brand theming](#multi-brand-theming)
- [Rendering and caching](#rendering-and-caching)
- [Performance budget](#performance-budget)
- [Accessibility](#accessibility)
- [Built with Claude Code](#built-with-claude-code)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Decisions log](#decisions-log)
- [Roadmap](#roadmap)

---

## Demo brands

Three fictional brands share one codebase and one content model. They differ only in **tokens** and **content**.

| Brand                                                                              | Personality      | Primary       | Type                          | Radius | Layout density                                 |
| ---------------------------------------------------------------------------------- | ---------------- | ------------- | ----------------------------- | ------ | ---------------------------------------------- |
| [**Northwind Coffee**](https://blocks-lab.milosposkuricakg.workers.dev/northwind/) | Warm, editorial  | Roasted amber | Serif headings (Merriweather) | Soft   | Airy: 3-column grids, generous section spacing |
| [**Volt Fintech**](https://blocks-lab.milosposkuricakg.workers.dev/volt/)          | Sharp, technical | Electric blue | Grotesk (Space Grotesk)       | Sharp  | Dense: 4-column grids, tight spacing           |
| [**Fern Health**](https://blocks-lab.milosposkuricakg.workers.dev/fern/)           | Calm, friendly   | Sage green    | Rounded sans (Montserrat)     | Pill   | Balanced: 2–3 columns, large type              |

The brand switcher in the header flips between them live. Same HTML, same components, different CSS variables.

---

## Tech stack

| Layer     | Choice                                          | Why                                                                                                                                                          |
| --------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Framework | **Astro**                                       | Content-heavy marketing site. Zero JS by default, islands only where interaction is real.                                                                    |
| UI        | **bejamas/ui**                                  | shadcn/ui's copy-and-own model, Astro-native, token-based, accessible, no client framework runtime.                                                          |
| Styling   | **Tailwind CSS v4**                             | `@theme` + CSS variables make tokens first-class.                                                                                                            |
| CMS       | **Sanity**                                      | Structured content, GROQ, TypeGen, Presentation tool for visual editing.                                                                                     |
| Types     | **TypeScript (strict)** + **Sanity TypeGen**    | A schema change breaks the build, not production.                                                                                                            |
| Monorepo  | **pnpm workspaces** + **Turborepo**             | Web app and Studio share types and run in one pipeline.                                                                                                      |
| Quality   | **ESLint, Prettier, Playwright, Lighthouse CI** | Automated guardrails for humans and AI alike.                                                                                                                |
| Hosting   | **Cloudflare Workers (static assets)**          | Edge-served static pages, built from GitHub, rebuilt via Sanity webhook → deploy hook ([ADR 0006](docs/decisions/0006-cloudflare-workers-static-assets.md)). |

**Offline mode:** the web app can run from local JSON fixtures (`USE_FIXTURES=true`), so the demo works without Sanity credentials or a network connection. Useful for interviews with flaky Wi-Fi.

---

## Architecture at a glance

```
            ┌──────────────────────┐
 Editors ──▶│   Sanity Studio      │  schemas, desk structure, migrations
            │   (apps/studio)      │
            └─────────┬────────────┘
                      │ GROQ (typed via TypeGen)
                      ▼
            ┌──────────────────────┐        ┌──────────────────────┐
            │   Astro web app      │◀──────▶│  Fixtures (offline)  │
            │   (apps/web)         │        │  apps/web/fixtures   │
            └─────────┬────────────┘        └──────────────────────┘
                      │ static HTML per brand + per page
                      ▼
            ┌──────────────────────┐
            │   CDN                │  rebuilt on publish via webhook
            └──────────────────────┘

 Page = ordered list of blocks
 Block type  ──▶  BlockRenderer  ──▶  blocks/*.astro  ──▶  ui/* (bejamas/ui)
 Brand       ──▶  data-brand on <html>  ──▶  CSS variables  ──▶  every component
```

**Key rule:** blocks know about content, `ui/` components know about nothing but props and tokens. Brands know about nothing but tokens.

---

## Folder structure

```
block-lab/
├── CLAUDE.md                      # Project rules for Claude Code (read automatically)
├── README.md                      # You are here
├── turbo.json
├── pnpm-workspace.yaml
├── wrangler.jsonc                 # Cloudflare: assets-only Worker serving apps/web/dist
├── lighthouserc.json              # Lighthouse CI budgets
│
├── .claude/
│   ├── settings.json              # Hooks + permissions (see "Guardrails")
│   ├── skills/
│   │   ├── new-block/SKILL.md     # Scaffold a block end to end (schema → query → component → fixture → story)
│   │   ├── new-brand/SKILL.md     # Add a brand theme from a palette + font + density
│   │   ├── perf-audit/SKILL.md    # Run Lighthouse, read the trace, propose ranked fixes
│   │   └── schema-migration/SKILL.md  # Write, dry-run and document a Sanity content migration
│   ├── agents/
│   │   ├── reviewer.md            # Read-only reviewer: tokens, a11y, perf, conventions
│   │   └── a11y-auditor.md        # Keyboard/ARIA/contrast check across all brands
│   └── commands/
│       └── ship-check.md          # /ship-check: typecheck, lint, test, Lighthouse, reviewer
│
├── apps/
│   ├── web/                       # Astro site
│   │   ├── astro.config.mjs
│   │   ├── fixtures/              # Offline JSON content per brand
│   │   │   ├── northwind/
│   │   │   ├── volt/
│   │   │   └── fern/
│   │   ├── public/
│   │   └── src/
│   │       ├── components/
│   │       │   ├── ui/            # bejamas/ui primitives (copied, owned, token-only)
│   │       │   │   ├── button/
│   │       │   │   ├── card/
│   │       │   │   ├── accordion/
│   │       │   │   └── ...
│   │       │   ├── blocks/        # One folder per CMS block type
│   │       │   │   ├── hero/
│   │       │   │   │   ├── Hero.astro
│   │       │   │   │   ├── hero.query.ts      # GROQ fragment for this block
│   │       │   │   │   └── index.ts
│   │       │   │   ├── feature-grid/
│   │       │   │   ├── logo-cloud/
│   │       │   │   ├── testimonials/
│   │       │   │   ├── stats/
│   │       │   │   ├── faq/
│   │       │   │   └── cta/
│   │       │   ├── layout/        # Header, Footer, Navigation, BrandSwitcher
│   │       │   └── BlockRenderer.astro   # Maps _type → block component
│   │       ├── layouts/
│   │       │   └── BaseLayout.astro      # <html data-brand>, SEO, fonts
│   │       ├── lib/
│   │       │   ├── sanity/
│   │       │   │   ├── client.ts
│   │       │   │   ├── queries.ts        # Page query composed from block fragments
│   │       │   │   └── sanity.types.ts   # Generated by TypeGen (never edit)
│   │       │   ├── content.ts            # getPage(): Sanity or fixtures
│   │       │   └── brands.ts             # Brand registry (slug, name, fonts)
│   │       ├── pages/
│   │       │   ├── index.astro           # Landing: pick a brand
│   │       │   ├── [brand]/[...slug].astro   # Static pages per brand
│   │       │   └── lab/
│   │       │       ├── blocks.astro      # Every block, every brand, side by side
│   │       │       └── tokens.astro      # Live token table per brand
│   │       └── styles/
│   │           ├── globals.css           # Tailwind v4, @theme inline, base tokens
│   │           └── brands/
│   │               ├── northwind.css
│   │               ├── volt.css
│   │               └── fern.css
│   │
│   └── studio/                    # Sanity Studio
│       ├── sanity.config.ts
│       ├── structure/             # Desk structure: content grouped by brand
│       ├── schemaTypes/
│       │   ├── documents/         # page, navigation, siteSettings, brand, testimonial
│       │   ├── blocks/            # hero, featureGrid, logoCloud, testimonials, stats, faq, cta
│       │   ├── objects/           # link, seo, cta, imageWithAlt, blockSettings
│       │   └── index.ts
│       ├── static/block-previews/ # Thumbnails shown in the block picker
│       └── migrations/            # Versioned, idempotent content migrations
│
├── packages/
│   └── tsconfig/                  # Shared strict TS config
│
├── tests/
│   ├── e2e/                       # Playwright: render every page for every brand
│   └── visual/                    # Screenshot diffs per block × brand
│
├── docs/
│   ├── ai-journal.md              # The honest log of working with AI (see below)
│   ├── decisions/                 # ADRs: why Astro, why tokens, why references
│   ├── content-model.md           # Diagram + editor guide
│   └── deployment.md              # GitHub → Cloudflare, Sanity rebuild webhook
│
└── .github/workflows/
    ├── ci.yml                     # typecheck, lint, test, build
    └── lighthouse.yml             # Lighthouse CI with performance budgets
```

### What lives where (and what must never)

| Folder                | Allowed                                                          | Never                                                      |
| --------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------- |
| `components/ui/`      | Props, slots, token classes (`bg-primary`, `rounded-[--radius]`) | Brand names, CMS types, data fetching, hex values          |
| `components/blocks/`  | Map CMS data → `ui/` components, block-level layout              | Brand conditionals, raw colors, client JS without a reason |
| `styles/brands/`      | CSS variables only                                               | Selectors targeting components                             |
| `lib/sanity/`         | Client, GROQ, generated types                                    | Presentation logic                                         |
| `schemaTypes/blocks/` | Content shape, validation, editor previews                       | Visual options design doesn't support ("pick any color")   |

---

## Content model

### Documents

- **`brand`**: name, slug, logo, default SEO. Every other document references a brand.
- **`page`**: title, slug, brand (reference), `blocks[]`, SEO.
- **`navigation`**: one per brand. Nested links (max depth 2). Internal links are _references_ to pages, so renaming a slug never breaks navigation.
- **`siteSettings`**: one per brand. Footer, social links, announcement bar.
- **`testimonial`**: reusable, referenced from the testimonials block.

### Blocks (the page builder)

| Block          | Key fields                                                                        | Notes                                                          |
| -------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `hero`         | heading, subheading, image, primary/secondary CTA, layout (`centered` \| `split`) | Image is the LCP element, so it's always eager + high priority |
| `featureGrid`  | heading, features[] (icon, title, text)                                           | Columns come from brand tokens, not from the editor            |
| `logoCloud`    | heading, logos[]                                                                  | Marquee option uses CSS only                                   |
| `testimonials` | heading, testimonials[] (references)                                              | References, not inline, so quotes are reusable                 |
| `stats`        | stats[] (value, label)                                                            |                                                                |
| `faq`          | heading, items[] (question, answer)                                               | Uses bejamas/ui Accordion: accessible, minimal JS              |
| `cta`          | heading, text, CTA, tone (`default` \| `inverted`)                                |                                                                |

Every block also gets a shared `blockSettings` object: anchor ID, top/bottom spacing (`none` \| `default` \| `large`), and a `hidden` toggle for drafting.

### Modeling principles

1. **Semantic, not visual.** `testimonials`, not `threeColumnBlueCards`. Design changes shouldn't require content migrations.
2. **Constrained choice.** Editors pick from options design supports (`tone: default | inverted`), never free color pickers.
3. **References for reuse, inline for one-offs.** Testimonials and CTAs that repeat across pages are documents.
4. **Previews everywhere.** Every block has a thumbnail in the picker and a meaningful list preview.
5. **Validation is documentation.** Required fields, max lengths for headings, alt text required on every image.
6. **Schema changes are migrations.** Never rename a field by hand in production. See `apps/studio/migrations/` and the `schema-migration` skill.

---

## Multi-brand theming

### Three token layers

```
Primitive         Semantic              Component (rare)
oklch(0.65 …)  →  --primary          →  --button-radius
Merriweather   →  --font-heading
4              →  --grid-cols-desktop
```

Components only ever read **semantic** tokens. Brands only ever set them.

### A brand is just a file of variables

```css
/* styles/brands/volt.css */
[data-brand="volt"] {
  --primary: oklch(0.62 0.21 255);
  --primary-foreground: oklch(0.98 0 0);
  --background: oklch(0.99 0 0);
  --foreground: oklch(0.18 0.02 255);
  --radius: 0.25rem;

  --font-heading: "Space Grotesk", system-ui, sans-serif;
  --font-body: "Inter", system-ui, sans-serif;

  /* Layout density: the part most multi-brand systems forget */
  --section-spacing: clamp(3rem, 6vw, 5rem);
  --container-max: 80rem;
  --grid-cols-desktop: 4;
  --type-scale-ratio: 1.2;
}
```

```css
/* styles/globals.css (excerpt) */
@import "tailwindcss";
@import "./brands/northwind.css";
@import "./brands/volt.css";
@import "./brands/fern.css";

@theme inline {
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --font-heading: var(--font-heading);
  --font-body: var(--font-body);
}
```

### Responsive differences without duplicated styles

Brands differ in _layout_, not just color. Instead of `if (brand === "volt")` or brand-specific breakpoints, layout is tokenized:

```astro
<!-- blocks/feature-grid/FeatureGrid.astro (excerpt) -->
<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-[repeat(var(--grid-cols-desktop),minmax(0,1fr))]">
```

- **Columns, spacing, container width, type scale** are tokens.
- **Fluid type and spacing** use `clamp()`, so there are fewer breakpoints to disagree about.
- **Container queries** let a block adapt to the space it's placed in, not just the viewport.

Result: Volt renders a dense 4-column grid, Northwind an airy 3-column one, from the same component.

### Brand switching

- **Production model:** each brand is statically generated under `/[brand]/...`, with `data-brand` set server-side. No flash, no JS.
- **Demo mode:** the header `BrandSwitcher` swaps `data-brand` on `<html>` with a few lines of inline script, so the audience can watch the same page re-skin live.

---

## Rendering and caching

| Route                                              | Strategy                                                                    | Why                                                   |
| -------------------------------------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------- |
| `/[brand]/[...slug]`                               | **SSG**                                                                     | Marketing content changes on publish, not per request |
| Rebuilds                                           | **Sanity webhook → deploy hook**                                            | Fresh content within a minute of publishing           |
| `/lab/*`                                           | SSG                                                                         | Internal showcase pages                               |
| Interactive bits (FAQ, brand switcher, mobile nav) | Minimal client JS via bejamas/ui's `@data-slot` libraries or inline scripts | No framework runtime shipped                          |

**Would this change for a bigger client?** Yes. With thousands of pages or personalization, I'd consider Astro server islands for dynamic fragments, or Next.js with tag-based revalidation. Writing that trade-off down is part of the exercise (see `docs/decisions/`).

---

## Performance budget

Enforced in CI by Lighthouse CI (`.github/workflows/lighthouse.yml`), on mobile emulation, for the home page of every brand.

| Metric                 | Budget                                      | How it's protected                                                                                        |
| ---------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| LCP                    | ≤ 2.5 s                                     | Hero image: AVIF/WebP, correct `sizes`, `loading="eager"`, `fetchpriority="high"`; preloaded heading font |
| CLS                    | ≤ 0.1                                       | Width/height on every image, `aspect-ratio` on media, fallback fonts with `size-adjust`                   |
| INP                    | ≤ 200 ms (field) / TBT ≤ 150 ms (lab proxy) | Zero JS by default, no third-party tags, interaction scripts are tiny                                     |
| JS per page            | ≤ 15 KB gzipped                             | Bundle size check in CI                                                                                   |
| Lighthouse Performance | ≥ 95                                        | Fails the build below                                                                                     |

Lab tools can't measure INP directly, so lab Total Blocking Time is used as a proxy and real-user data would be collected in production with the `web-vitals` library.

---

## Accessibility

- bejamas/ui components follow WAI-ARIA patterns (focus management, keyboard navigation).
- Every brand palette is checked for **WCAG AA contrast** on its semantic pairs (`primary` / `primary-foreground`, etc.). The `new-brand` skill fails if contrast fails.
- Alt text is **required** in the schema, not optional.
- Playwright runs an axe check on every page × every brand.

---

## Built with Claude Code

This section is the real story of how the project was built: what worked, what didn't, and the guardrails that kept it honest. The day-by-day log lives in [`docs/ai-journal.md`](docs/ai-journal.md).

### The workflow

1. **Plan before code.** Every feature started in plan mode: Claude proposes a plan, I edit it, only then does it write code. Most of the value is in correcting the plan, not the code.
2. **Conventions live in `CLAUDE.md`.** Token rules, folder rules, "never hard-code colors", "every block needs a fixture". Rules written once, applied every session.
3. **Repeatable work becomes a skill.** The second time I explained how to add a block, I turned it into the `new-block` skill. Now adding a block is one request, and it's done the same way every time.
4. **Hooks enforce what prompts can't.** After every file edit, a hook runs Prettier and a typecheck. The AI can forget a rule; the hook can't.
5. **A separate reviewer.** A read-only `reviewer` subagent checks each change against the project rules without having written it, so the work isn't grading itself.
6. **Humans own the merge.** Every change was read, run and understood before committing. If I couldn't explain a line, it didn't ship.

### Skills

| Skill              | What it does                                                                                                                                                | Why it exists                                                     |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `new-block`        | Creates the Sanity schema, block preview, GROQ fragment, Astro component, fixtures for all three brands, and registers it in `BlockRenderer` and the Studio | Adding a block touches 7 files. Doing it by hand, I'd forget one. |
| `new-brand`        | Takes a name, primary color, font and density; generates the brand CSS file, checks AA contrast, adds it to the registry and switcher                       | Proves "a new brand is a config change, not a code change"        |
| `perf-audit`       | Runs Lighthouse for each brand, reads the results, and returns ranked fixes per metric with the file to change                                              | Turns "the score dropped" into a concrete list                    |
| `schema-migration` | Writes a migration script, dry-runs it against a dataset copy, documents it in `docs/decisions/`                                                            | Schema changes are where headless projects quietly break          |

Example skill file:

```markdown
---
name: new-block
description: Scaffold a new page-builder block end to end (Sanity schema, preview, GROQ fragment, Astro component, fixtures, registration). Use when asked to add or create a block or section type.
---

# New block

Inputs: block name (camelCase for schema, kebab-case for folder), fields, intended layout.

1. Schema: create `apps/studio/schemaTypes/blocks/<name>.ts`.
   - Semantic name, constrained options only, required fields validated.
   - Include `blockSettings` and a `preview` config.
   - Register in `schemaTypes/index.ts` and in the page `blocks[]` array.
2. GROQ: create `apps/web/src/components/blocks/<kebab>/<kebab>.query.ts`
   and add it to the page query in `lib/sanity/queries.ts`.
3. Types: run `pnpm typegen`. Never edit `sanity.types.ts` by hand.
4. Component: create `<Name>.astro` using only `components/ui/*` and token classes.
   - No hex values, no brand conditionals, no client JS unless the block is interactive.
   - Images: width/height set; eager + fetchpriority only if it can be the LCP element.
5. Register the type in `BlockRenderer.astro`.
6. Fixtures: add an example to each brand under `apps/web/fixtures/<brand>/`.
7. Verify: `pnpm typecheck && pnpm test:e2e`, then open `/lab/blocks` and check all three brands.
8. Report: list every file created or changed.
```

### Guardrails

- **Hooks** (`.claude/settings.json`): format + typecheck after edits; block edits to `sanity.types.ts` and `.env*`.
- **Permissions:** no `git push`, no deploys, no dataset writes without asking.
- **Secrets:** never in prompts, never in fixtures. `.env.example` only.
- **Tests as the source of truth:** a passing explanation from the AI is not evidence; a passing test is.
- **Real tools over guesses:** Lighthouse and the browser for performance claims, not model intuition. Where available, MCP servers (for example a browser or DevTools server for traces and screenshots) let Claude check its own work against reality.

### What AI was great at

- Scaffolding repetitive structure (schemas, fixtures, block boilerplate) consistently.
- Turning a vague idea into a plan I could critique.
- Generating realistic fixture content for three fictional brands.
- Explaining unfamiliar APIs, then pointing to the docs to confirm.

### Where I had to step in

_(Fill these with real examples from `docs/ai-journal.md` as you build. Specific stories beat general claims.)_

- **Stale CDN reads.** It configured the build-time Sanity client with `useCdn: true` ("static build, so the CDN is fine"). The first real build after seeding showed one brand as empty: the CDN served a cached pre-import answer. Webhook rebuilds would have shipped stale content after every publish. Fixed with `useCdn: false` ([ADR 0004](docs/decisions/0004-ssg-with-webhook-rebuilds.md)).
- **Outdated APIs from memory.** Sanity icons moved to per-icon imports, GitHub Actions moved to v7, Lighthouse 13 renamed its LCP audits. Each was caught by checking current docs or release tags, not by the first draft.
- **Invisible content.** Fixture IDs used dots (`northwind.page.home`); in Sanity a dot makes a document private, so the import would have "worked" and rendered nothing publicly. Caught while writing the seed script.
- **Hook loop risk.** The typecheck-on-stop hook needed a `stop_hook_active` guard so a failing typecheck can't keep Claude in an endless retry.

### AI journal template

`docs/ai-journal.md` uses one entry per session:

```markdown
## 2026-12-10: FAQ block

- **Asked:** add an accessible FAQ block using bejamas/ui Accordion
- **Plan changes I made:** reused Accordion instead of a custom disclosure
- **What it got right:** schema + fixtures in one pass via `new-block`
- **What I corrected:** answer field was plain text; changed to portable text
- **Rule added to CLAUDE.md:** none / "…"
- **Time:** ~25 min (estimate by hand: ~1.5 h)
```

---

## Getting started

Requirements: Node 24 LTS (Astro needs ≥ 22.23.4; see `.nvmrc`) and pnpm.

```bash
pnpm install

# Option A: offline, no Sanity needed
USE_FIXTURES=true pnpm dev

# Option B: with Sanity
pnpm --filter @block-lab/studio exec sanity login   # once
pnpm --filter @block-lab/studio seed:import --all   # first time only: fixtures → dataset (never overwrites)
pnpm dev                                            # web on :4321, studio on :3333
```

The Sanity project ID and dataset are public identifiers, so they have committed defaults
(`apps/studio/env.ts`, `apps/web/src/lib/sanity/config.ts`). Override them with
`PUBLIC_SANITY_PROJECT_ID` / `PUBLIC_SANITY_DATASET` (web) and `SANITY_STUDIO_PROJECT_ID` /
`SANITY_STUDIO_DATASET` (studio). A `SANITY_API_READ_TOKEN` is only needed for a private dataset.

Then open:

- `/` to pick a brand
- `/lab/blocks` to see every block in every brand
- `/lab/tokens` to see each brand's tokens side by side

---

## Scripts

| Command               | What it does                                             |
| --------------------- | -------------------------------------------------------- |
| `pnpm dev`            | Runs web + studio                                        |
| `pnpm build`          | Builds all brands statically                             |
| `pnpm typegen`        | Regenerates Sanity types from schema + queries           |
| `pnpm test`           | Unit tests: the GROQ query run against the seed data     |
| `pnpm seed:build`     | Converts fixtures into a Sanity import file (no network) |
| `pnpm typecheck`      | Strict TypeScript across the monorepo                    |
| `pnpm lint`           | ESLint + Prettier check                                  |
| `pnpm test:e2e`       | Playwright: every page × every brand, plus axe           |
| `pnpm test:visual`    | Screenshot diffs per block × brand                       |
| `pnpm lhci`           | Lighthouse CI against the performance budget             |
| `pnpm migrate <name>` | Dry-runs a content migration (`--no-dry-run` writes)     |
| `pnpm check:js`       | Per-page gzipped JS against the 15 KB budget             |
| `pnpm check:contrast` | WCAG AA contrast for every brand's semantic color pairs  |
| `pnpm cf:preview`     | Build + serve locally in the Cloudflare runtime          |

---

## Decisions log

Short ADRs in `docs/decisions/`:

1. **Astro over Next.js** for a content-only marketing site (zero JS default, islands). Next.js would win for app-like features or heavy personalization.
2. **Tokens for layout, not just color.** Brand differences in density were the real duplication risk.
3. **References for testimonials.** Reuse across pages and brands without copy-paste drift.
4. **SSG + webhook rebuilds** over SSR. Content changes on publish, not per request.
5. **Fixtures as a first-class content source.** Demos and tests never depend on the network.

---

## Roadmap

- [ ] Visual editing with Sanity's Presentation tool
- [ ] Localization (field-level vs document-level comparison)
- [ ] Scheduled launches with Content Releases
- [ ] Dark mode per brand
- [ ] A fourth brand added live, in under five minutes, with the `new-brand` skill

---

_Built as a learning and showcase project. All brands, content and imagery are fictional._

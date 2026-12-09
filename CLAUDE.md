# CLAUDE.md: Block Lab project rules

Read README.md for the full concept. These rules apply to every change.

## Stack

Astro, Tailwind CSS v4, bejamas/ui (copied into `apps/web/src/components/ui`), Sanity, TypeScript strict, pnpm + Turborepo.
Before using an API you are unsure about (Astro, Sanity, Tailwind v4, bejamas/ui), check the current docs rather than relying on memory. bejamas/ui docs: https://ui.bejamas.com/docs/introduction

## Workflow

- Start every feature in plan mode. Wait for approval before writing code.
- Use the skills in `.claude/skills/` when a task matches one (new block, new brand, perf audit, migration).
- After finishing a change, run `pnpm typecheck && pnpm lint && pnpm test:e2e` and report results honestly, including failures.
- Append a short entry to `docs/ai-journal.md` at the end of each session.
- Work on a branch and commit there. The human ships with `pnpm ship` (push → PR → auto-merge when green); `main` only accepts green PRs.

## Hard rules

- Never hard-code colors, fonts, radius or spacing values. Use semantic token classes (`bg-primary`, `text-foreground`, `font-heading`).
- Never write brand conditionals (`if brand === ...`) in components. Brand differences live only in `styles/brands/*.css`.
- `components/ui/` knows nothing about the CMS or brands. `components/blocks/` maps CMS data to `ui/` components.
- No client JavaScript unless the component is genuinely interactive. No React/Vue islands without a written reason.
- Every image has width and height. Only a possible LCP image gets `loading="eager"` and `fetchpriority="high"`.
- Every new block needs: schema, preview, GROQ fragment, component, fixtures for all three brands, registration in `BlockRenderer.astro`.
- Never edit `sanity.types.ts` by hand; run `pnpm typegen`.
- Schema changes that affect existing content require a migration in `apps/studio/migrations/`.
- Never touch `.env*`, never print secrets, never `git push` or deploy.
- All brands and content are fictional. Never use real company names, logos or copy.

## Accessibility

- Interactive elements are real `<button>`/`<a>` elements with visible focus states.
- Brand palettes must pass WCAG AA contrast on semantic pairs.
- Alt text is required on all images.

---
description: Run every quality gate (types, lint, unit, e2e + axe, contrast, JS budget, Lighthouse) and an independent review before committing.
---

Run the full pre-ship check for Block Lab and report honestly. Stop at nothing: run every step even if an earlier one fails, then summarize.

1. `pnpm typecheck`
2. `pnpm lint`
3. `pnpm test` (GROQ query vs seed data)
4. `pnpm test:e2e` (every page × brand, desktop + mobile, axe)
5. `pnpm check:contrast`
6. `USE_FIXTURES=true pnpm --filter @block-lab/web build && pnpm check:js`
7. `pnpm lhci` (Lighthouse budgets; skip with a note if Chrome is unavailable)
8. Use the `reviewer` subagent on the current diff.

Report a table: step, result (pass/fail/skipped), key numbers (test counts, Lighthouse scores, JS KB). Then list blocking issues from the reviewer. End with a one-line verdict: ready to commit, or what must be fixed first. Do not commit; the human owns the commit.

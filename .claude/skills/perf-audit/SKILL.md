---
name: perf-audit
description: Run Lighthouse against every brand's home page, read the results, and return ranked fixes per metric with the file to change. Use when asked about performance, Lighthouse, Core Web Vitals, LCP/CLS/INP, page speed, or when the score dropped.
---

# Performance audit

Measure; never guess. Performance claims need a Lighthouse run or a trace, not intuition.

1. **Build from fixtures** (deterministic, no network): `USE_FIXTURES=true pnpm --filter @block-lab/web build`.
2. **JS budget** `pnpm check:js`: per-page gzipped JS vs the 15 KB budget.
3. **Lighthouse** `pnpm lhci`: mobile, 3 runs per brand home page, median, assertions from `lighthouserc.json`. Reports land in `.lighthouseci/`.
4. **Read the results**: open the JSON reports in `.lighthouseci/` (`lhr-*.json`, Lighthouse 13). For each URL, use the **median** run and extract:
   - `categories.performance.score`, `categories.accessibility.score`
   - `audits["largest-contentful-paint"]`, plus `lcp-breakdown-insight` (which element; TTFB / load delay / load time / render delay) and `lcp-discovery-insight` (is the LCP image discoverable and prioritized)
   - `audits["cumulative-layout-shift"]` and `layout-shifts` items
   - `audits["total-blocking-time"]`, `bootup-time`, `mainthread-work-breakdown`
   - `render-blocking-insight`, `font-display-insight`, `unused-javascript`
     Ignore a single outlier run (a cold first run can show high TBT); compare medians.
5. **Rank fixes** by metric, worst gap to budget first. For each fix give: the metric, the evidence (number + audit), the file to change, the change, and the expected effect. Typical places:
   - LCP: `components/blocks/hero/Hero.astro` (eager + fetchpriority only on the LCP image, `sizes`), `layouts/BaseLayout.astro` (font preload)
   - CLS: image `width`/`height`, font fallbacks (`astro.config.mjs` fonts, `optimizedFallbacks`)
   - TBT/INP: scripts in `components/ui/*`, `ReskinBar.astro`
6. **Don't apply fixes in this skill** unless asked. If asked, change one thing at a time and re-run steps 1–4 to show before/after numbers.

Note: lab tools can't measure INP. Report TBT as the lab proxy and say so.

# 0001. Astro over Next.js for a content-only site

- Status: Accepted
- Date: 2026-12-08

## Context

Block Lab is a marketing site: content pages, a handful of interactive widgets (FAQ accordion, mobile menu, brand switcher), no logged-in state, no per-request personalization. The performance budget allows 15 KB of JS per page.

## Decision

Astro with static output. Components render to HTML at build time; interactivity uses bejamas/ui's tiny `@data-slot` scripts or native elements (`<details>`), never a framework runtime.

## Consequences

- Measured: 0–4.8 KB gzipped JS per page (`pnpm check:js`), Lighthouse performance 1.0 median on mobile for every brand.
- No React in the web app. If a genuinely app-like widget appears, it needs an island and a written reason (CLAUDE.md).
- Sanity's Studio is React, but it's a separate app; it never ships to site visitors.

## Would change if

Heavy personalization, logged-in areas, or thousands of pages with frequent edits. Then Next.js with tag-based revalidation (or Astro server islands for the dynamic fragments) would be worth the runtime.

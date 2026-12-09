# 0004. SSG with webhook rebuilds; build-time reads bypass the API CDN

- Status: Accepted
- Date: 2026-12-09

## Context

Content changes on publish, not per request. Static pages are the fastest and cheapest thing to serve. The cost is freshness: a publish must trigger a rebuild.

## Decision

- All routes are pre-rendered (`output: "static"`).
- A Sanity webhook on publish POSTs to a Cloudflare Workers Builds deploy hook, which rebuilds and deploys (see `docs/deployment.md`).
- The build-time Sanity client uses `useCdn: false`.

## Why `useCdn: false`

Found the hard way: the first build after seeding the dataset still saw no content for one brand. The API CDN served the empty answer it had cached from an earlier build. A webhook-triggered rebuild seconds after a publish would hit the same stale cache and ship old content. Builds make a handful of queries, so the uncached API costs nothing noticeable.

## Consequences

- Freshness is roughly one build (≈ 1 minute) after publish.
- Every publish rebuilds every brand. Fine at this size.

## Would change if

Thousands of pages or edits every few minutes. Then on-demand rendering with cache tags (or Astro server islands for fresh fragments) beats full rebuilds.

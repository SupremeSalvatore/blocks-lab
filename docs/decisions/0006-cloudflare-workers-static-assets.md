# 0006. Host on Cloudflare Workers static assets

- Status: Accepted
- Date: 2026-12-09

## Context

The README first said "Netlify or Vercel". The site is fully static, the repo lives on GitHub, and we need a rebuild hook for Sanity webhooks.

Cloudflare's docs (checked 2026-12-09) recommend starting new static sites on Workers rather than Pages. Pages is not deprecated, but new features land on Workers.

## Decision

- An assets-only Worker (`wrangler.jsonc` at the repo root, no Worker code) serves `apps/web/dist`.
- Workers Builds connects the GitHub repo and deploys `main`. Builds for other branches (previews) are an opt-in setting.
- `not_found_handling: "404-page"` serves `404.html` with a real 404 status; `html_handling: "auto-trailing-slash"` matches Astro's directory output.
- `public/_headers` sets `immutable` caching for fingerprinted `/_astro/*` files.
- A Workers Builds deploy hook is the Sanity webhook target.

Verified locally with `wrangler dev` (workerd): routes, the trailing-slash redirect, the 404 status and cache headers.

## Consequences

- No server code to maintain; static assets are served at the edge, free tier covers a demo.
- The deploy hook URL is a secret (anyone with it can trigger builds). It lives only in Sanity's webhook settings.
- Workers Builds runs its own build; GitHub Actions only checks. Two systems, but deploy credentials never sit in GitHub.

## Would change if

We needed SSR. Then the Astro Cloudflare adapter on the same Worker, or a different host.

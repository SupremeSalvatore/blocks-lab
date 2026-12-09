# Deployment: GitHub → Cloudflare Workers

The site is static. Cloudflare serves `apps/web/dist` from an assets-only Worker ([ADR 0006](decisions/0006-cloudflare-workers-static-assets.md)). Cloudflare builds it from GitHub, and Sanity triggers a rebuild on publish.

```
push to main ──► Workers Builds: pnpm install → build → wrangler deploy ──► block-lab.<account>.workers.dev
Sanity publish ──► webhook ──► deploy hook ──┘
pull request ──► GitHub Actions: CI + Lighthouse (checks only, never deploys)
```

These steps are done by a person in the Cloudflare and Sanity dashboards. Claude does not push or deploy (CLAUDE.md).

## 1. Push the repo to GitHub

Create an empty repository, then from the repo root:

```bash
git remote add origin https://github.com/<you>/blocks-lab.git
git push -u origin main
```

CI (`ci.yml`) and Lighthouse (`lighthouse.yml`) run on every push and pull request. Neither needs secrets.

## 2. Create the Worker from the repo

Cloudflare dashboard → **Workers & Pages** → **Create application** → **Import a repository** → GitHub → pick the repo.

| Setting           | Value                                               |
| ----------------- | --------------------------------------------------- |
| Project name      | `block-lab` (must equal `name` in `wrangler.jsonc`) |
| Production branch | `main`                                              |
| Root directory    | empty (repo root, where `wrangler.jsonc` lives)     |
| Build command     | `pnpm --filter @block-lab/web build`                |
| Deploy command    | `npx wrangler deploy` (default)                     |

Build variables: none are required. The Sanity project ID and dataset are public and default to `f24dw9q3` / `production` in `apps/web/src/lib/sanity/config.ts`. Add `PUBLIC_SANITY_PROJECT_ID` / `PUBLIC_SANITY_DATASET` only to point at another project.

Node comes from `.nvmrc` (24, the current LTS; Astro needs ≥ 22.23.4) and pnpm from `packageManager` in `package.json`.

> **Check on the first build:** the build image's default pnpm is older than this repo's. Corepack should pick up the `packageManager` version; if the log shows an old pnpm or a lockfile error, add a build variable `PNPM_VERSION` with the version from `package.json`.

## 3. Rebuild on publish (Sanity webhook)

1. Cloudflare: Worker → **Settings** → **Builds** → **Deploy Hooks** → name `sanity-publish`, branch `main` → **Create**. Copy the URL.
   Treat it as a secret: anyone with it can trigger builds. If it leaks, delete it and create a new one.
2. Sanity: [sanity.io/manage](https://www.sanity.io/manage) → project `f24dw9q3` → **API** → **Webhooks** → **Create webhook**:

| Field       | Value                                                                     |
| ----------- | ------------------------------------------------------------------------- |
| URL         | the deploy hook URL                                                       |
| Dataset     | `production`                                                              |
| Trigger on  | Create, Update, Delete                                                    |
| Filter      | `_type in ["page", "navigation", "siteSettings", "testimonial", "brand"]` |
| Drafts      | off (only published changes rebuild)                                      |
| HTTP method | POST                                                                      |

Cloudflare de-duplicates: a second POST while a build is still queued returns the queued build instead of starting another, so a burst of publishes costs one build.

Builds read the Sanity API directly, not its CDN, so a rebuild right after a publish sees the new content ([ADR 0004](decisions/0004-ssg-with-webhook-rebuilds.md)).

## 4. Studio CORS

For a deployed Studio (`sanity deploy`, e.g. `block-lab.sanity.studio`) nothing extra is needed. For any other Studio host, add its origin under **API → CORS origins** with credentials allowed. `http://localhost:3333` is already there.

## Try the Cloudflare runtime locally

```bash
pnpm cf:preview
```

This builds the site and serves it with `wrangler dev` (the same workerd runtime, nothing is deployed). Check `/volt/about` redirects to `/volt/about/`, unknown paths return the 404 page with status 404, and `/_astro/*` responses carry `immutable` caching.

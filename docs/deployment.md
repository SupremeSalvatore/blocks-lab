# Deployment: GitHub → Cloudflare Workers

The site is static. Cloudflare serves `apps/web/dist` from an assets-only Worker ([ADR 0006](decisions/0006-cloudflare-workers-static-assets.md)). Cloudflare builds it from GitHub, and Sanity triggers a rebuild on publish.

```
push to main ──► Workers Builds: pnpm install → build → wrangler deploy ──► blocks-lab.milosposkuricakg.workers.dev
Sanity publish ──► webhook ──► deploy hook ──┘
pull request ──► GitHub Actions: CI + Lighthouse ──► must be green to merge into main
```

These steps are done by a person in the Cloudflare and Sanity dashboards. Claude does not push or deploy (CLAUDE.md).

## 1. Push the repo to GitHub

Create an empty repository, then from the repo root:

```bash
git remote add origin https://github.com/SupremeSalvatore/blocks-lab.git
git push -u origin main
```

CI (`ci.yml`) and Lighthouse (`lighthouse.yml`) run on every pull request and on `main`. Neither needs secrets.

## 2. Create the Worker from the repo

Cloudflare dashboard → **Workers & Pages** → **Create application** → **Import a repository** → GitHub → pick the repo.

| Setting           | Value                                                |
| ----------------- | ---------------------------------------------------- |
| Project name      | `blocks-lab` (must equal `name` in `wrangler.jsonc`) |
| Production branch | `main`                                               |
| Root directory    | empty (repo root, where `wrangler.jsonc` lives)      |
| Build command     | `pnpm --filter @block-lab/web build`                 |
| Deploy command    | `npx wrangler deploy` (default)                      |

Build variables: none are required. The Sanity project ID and dataset are public and default to `f24dw9q3` / `production` in `apps/web/src/lib/sanity/config.ts`. Add `PUBLIC_SANITY_PROJECT_ID` / `PUBLIC_SANITY_DATASET` only to point at another project.

Node comes from `.nvmrc` (24, the current LTS; Astro needs ≥ 22.23.4) and pnpm from `packageManager` in `package.json`.

> **Troubleshooting:** Cloudflare's build image ships an older default pnpm; Corepack switches to the `packageManager` version. If a build log ever shows an old pnpm or a lockfile error, add a build variable `PNPM_VERSION` with the version from `package.json`.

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

## 4. Studio hosting and CORS

CORS is Sanity's list of browser origins allowed to call its API **from a browser**. Only the Studio does that (it loads and saves content as you edit). The website does not: it reads Sanity at build time on Cloudflare's build servers, and images are plain `<img>` tags on `cdn.sanity.io`. So the site's URL does **not** need a CORS entry.

| Studio runs at                                                                | CORS                                                  |
| ----------------------------------------------------------------------------- | ----------------------------------------------------- |
| `http://localhost:3333` (`pnpm dev`)                                          | already allowed                                       |
| `<name>.sanity.studio` (`pnpm --filter @block-lab/studio exec sanity deploy`) | allowed automatically                                 |
| anywhere else (own domain)                                                    | add it under **API → CORS origins**, with credentials |

Deploy the Studio when someone other than you edits content; otherwise it only exists while `pnpm dev` runs. Re-run `sanity deploy` after schema changes so editors get the new fields (for example the brand's **Live** switch).

## 5. Only green code reaches production

Cloudflare deploys whatever lands on `main`, so `main` is protected on GitHub:

- Changes go through a pull request; direct pushes to `main` are rejected (admins included).
- The PR can only merge when **Typecheck, lint, unit, e2e, budgets** and **Performance budget (mobile, every brand)** are green, on a branch that is up to date with `main`.

Day to day:

```bash
git switch -c my-change   # work on a branch, commit as usual
pnpm ship                 # push → PR → auto-merge when green → back on an updated main
```

`pnpm ship` (`scripts/ship.sh`) refuses to run on `main` or with uncommitted changes. It waits for the required checks and prints the failing one if anything goes red; nothing merges then. `pnpm ship --no-wait` returns right after enabling auto-merge. Claude is not allowed to run it (it pushes).

Checks run on pull requests only (plus a manual "Run workflow" button). Re-running them after the merge would test the same code again: `main` only accepts green PRs that are up to date with it. Lighthouse runs on one machine per brand in parallel; the summary job **Performance budget (mobile, every brand)** is the one branch protection requires.

Content is separate: Studio → Publish → webhook → rebuild of `main`. It never goes through git.

## Try the Cloudflare runtime locally

```bash
pnpm cf:preview
```

This builds the site and serves it with `wrangler dev` (the same workerd runtime, nothing is deployed). Check `/volt/about` redirects to `/volt/about/`, unknown paths return the 404 page with status 404, and `/_astro/*` responses carry `immutable` caching.

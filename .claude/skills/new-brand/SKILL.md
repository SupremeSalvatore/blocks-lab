---
name: new-brand
description: Add a new fictional brand theme from a name, primary color, fonts and layout density; generates the token file, checks WCAG AA contrast, registers fonts and the brand, and adds fixtures. Use when asked to add, create or theme a brand.
---

# New brand

A new brand is a config change, not a code change. If you find yourself editing a component, stop: the token is missing, not the component.

Inputs (ask if missing): name (fictional, never a real company), slug, personality, primary color, heading and body font, density (airy / balanced / dense).

1. **Tokens** `apps/web/src/styles/brands/<slug>.css`: copy an existing brand file and change values only.
   - `[data-brand="<slug>"] { ... }` with **every** variable the other brands set (colors, `--radius`, fonts, density). Missing variables silently fall back to defaults.
   - Colors in `oklch()`. Derive secondary/muted/accent from the primary hue.
   - Density presets:
     - airy: `--section-spacing: clamp(5rem, 10vw, 9rem)`, cols 3/3, ratio 1.25
     - balanced: `clamp(4rem, 8vw, 7rem)`, cols 2/3, ratio 1.333
     - dense: `clamp(3rem, 6vw, 5rem)`, cols 3/4, ratio 1.2
2. **Contrast** `pnpm check:contrast`. It must pass for every pair. If not, adjust lightness (the L in oklch) of the failing token, not the pair list.
3. **Import** the file in `apps/web/src/styles/globals.css` next to the others.
4. **Fonts**: if the font is new, add it to `fonts` in `apps/web/astro.config.mjs` (Fontsource provider, only the weights used, a generic last fallback for optimized fallbacks). Point `--font-heading` / `--font-body` at its `cssVariable`.
5. **Registry** `apps/web/src/lib/brands.ts`: add the slug to `BRAND_SLUGS` and an entry to `brands`. Font variables are typed; a typo fails typecheck.
6. **Fixtures** `apps/web/fixtures/<slug>/`: `brand.json`, `navigation.json`, `site-settings.json`, `testimonials.json`, `pages/home.json` (all 7 blocks) and `pages/about.json`. Use dash-separated `_id`s (`<slug>-page-home`); dotted IDs are private in Sanity. Copy is fictional.
7. **Hero art**: add `public/images/<slug>/hero.svg` and `about.svg` (1200×800) in the brand's palette.
8. **Verify** `pnpm typecheck && pnpm lint && pnpm test && pnpm test:e2e`.
   - The e2e density test in `tests/e2e/interactions.spec.ts` lists expected columns per brand: add the new one.
   - Open `/`, `/<slug>/`, `/lab/blocks` and `/lab/tokens`.
9. **Sanity content before the code reaches `main`** (the production build fails for a brand without content). Ask first, it writes to the dataset: `pnpm --filter @block-lab/studio seed:import --brand <slug>`. It only creates missing documents; never use `--replace` or `--all` unless the user asks to reset content.
10. **Report** files changed, contrast results, test results, and the dataset step if not done.

# 0002. Tokens for layout density, not just color

- Status: Accepted
- Date: 2026-12-08

## Context

The three brands differ in more than palette: Northwind is airy, Volt is dense, Fern sits in between. The obvious shortcut, `if (brand === "volt") cols = 4`, puts brand knowledge into components and multiplies with every brand.

## Decision

Three layers:

1. **Brand files** (`styles/brands/*.css`) set semantic variables only: colors, radius, fonts and density (`--grid-cols-desktop`, `--grid-cols-wide`, `--section-spacing`, `--type-scale-ratio`).
2. **`globals.css`** maps them to Tailwind utilities via `@theme inline` (`bg-primary`, `gap-grid`, `py-section`, `text-h2`).
3. **Components** use only those utilities and container queries (`@4xl:`), so a block adapts to the space it's given, which `/lab/blocks` relies on.

Enforced by an ESLint rule (no hex colors in components), the `reviewer` agent, and `pnpm check:contrast` (WCAG AA for every semantic pair in every brand).

## Consequences

- Adding a brand is a CSS file plus registry entry; no component changes (see the `new-brand` skill).
- Some designs are harder to express as tokens (e.g. a brand wanting a different card layout). Those become a constrained block option, not a brand conditional.

## Would change if

A brand needed structurally different components. That's a sign it's a different design system, not a theme.

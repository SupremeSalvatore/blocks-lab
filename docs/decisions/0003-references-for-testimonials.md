# 0003. Testimonials are referenced documents

- Status: Accepted
- Date: 2026-12-08

## Context

The same quote appears on the home page, the about page and campaign pages. Inline copies drift: a corrected job title gets fixed in one place only.

## Decision

`testimonial` is a document. The `testimonials` block holds references, filtered in the Studio to the same brand (`sameBrand` helper), and GROQ dereferences them (`testimonials[]->{...}`).

## Consequences

- One edit updates every page that uses the quote.
- Deleting a referenced testimonial is blocked by Sanity's strong references, which is the safe default.
- Brand isolation is enforced by the reference filter, not by convention.

## Would change if

Quotes became page-specific (e.g. per-campaign variants). Then inline objects would be simpler.

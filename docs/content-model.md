# Content model

One model for every brand. Brands differ in tokens and content, never in schema.

```mermaid
erDiagram
  brand ||--o{ page : "brand ref"
  brand ||--|| navigation : "one per brand"
  brand ||--|| siteSettings : "one per brand"
  brand ||--o{ testimonial : "brand ref"
  page ||--o{ block : "blocks[]"
  block }o--o{ testimonial : "testimonials block refs"
  navigation ||--o{ navItem : "items[]"
  navItem }o--o| page : "internal link"
```

## Documents

| Type           | Per brand | Purpose                                                                                                       |
| -------------- | --------- | ------------------------------------------------------------------------------------------------------------- |
| `brand`        | 1         | Name (shown in header, footer and switcher) and slug (the URL prefix). Its look lives in code as tokens       |
| `page`         | many      | Title, slug, `blocks[]` page builder, SEO. Slug `home` is `/<brand>/`                                         |
| `navigation`   | 1         | Header links, one level of children                                                                           |
| `siteSettings` | 1         | Announcement bar, footer tagline, footer and social links                                                     |
| `testimonial`  | many      | Quote, author, role, company. Reused by reference ([ADR 0003](decisions/0003-references-for-testimonials.md)) |

Every document except `brand` has a required `brand` reference. `navigation` and `siteSettings` are validated as one per brand.

## Blocks

| Block          | Content                                          | Options                  |
| -------------- | ------------------------------------------------ | ------------------------ |
| `hero`         | heading, subheading, image, two links            | layout: centered / split |
| `featureGrid`  | heading, intro, features (icon, title, text)     | icon from a fixed list   |
| `logoCloud`    | heading, logos (name, image)                     | marquee on/off           |
| `testimonials` | heading, references to testimonials (same brand) |                          |
| `stats`        | heading, stats (value, label)                    |                          |
| `faq`          | heading, items (question, answer)                |                          |
| `cta`          | heading, text, link                              | tone: default / inverted |

Every block also has **Settings**: anchor ID, spacing above/below (none / default / large) and "hidden".

The option lists and length limits live once in `packages/content-model` and are shared by the Studio and the web app.

## Guide for editors

- **Start in your brand.** In the Studio, open **Content by brand** → your brand. New documents created there get the brand filled in, and reference pickers only show that brand's pages and testimonials.
- **Build a page from blocks.** Use **Add item** in the page builder; each block shows a thumbnail. Reorder by dragging.
- **There are no color, font or size pickers, on purpose.** The brand's design decides those. If something needs to look different, ask for a block option.
- **Rename a brand** on its brand document; the header, footer and switcher follow on the next publish. Page SEO titles, testimonials and other copy that mention the name are separate text: update them where they are.
- **Hide instead of delete** while you experiment: Settings → Hidden. Hidden blocks aren't rendered.
- **Alt text is required** on every image. Describe what the image shows, or what it does if it's a link.
- **Links:** choose _Internal_ to link a page of your brand (it updates if the slug changes), _External_ for anything else.
- **Publishing rebuilds the site.** Changes are live about a minute after you click Publish. Drafts are never shown.
- **Length limits** (e.g. 80 characters for headings) keep layouts intact on mobile; the Studio flags text that is too long.

## For developers

- Fields → GROQ → zod must agree; `pnpm typecheck` fails if they don't ([ADR 0007](decisions/0007-groq-schema-contract.md)).
- New block: use the `new-block` skill. Changing an existing field: use the `schema-migration` skill.

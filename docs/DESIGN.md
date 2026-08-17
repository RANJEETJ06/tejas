# Design

## The idea

**A shipping manifest, not a shopfront.**

The business sells specifications to people who read specifications. So the site is built
to look like a document that has been stamped and filed: warm paper, hairline rules, a
serif for language and a monospace for anything a machine produced — SKUs, HS codes,
tonnages, coordinates, transit times.

That split is the whole system. If a human wrote it, it is set in the serif. If it came off
an instrument, a scale or a customs schedule, it is set in mono, uppercase, letterspaced.
Nothing else is needed to make the page read as a trade document.

Light theme throughout, because that is what a document looks like.

## Type

| Role | Stack |
| --- | --- |
| Display & body | `"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", "Hoefler Text", Georgia, serif` |
| Data & labels | `"Cascadia Mono", "SF Mono", ui-monospace, Consolas, "Liberation Mono", Menlo, monospace` |

No webfont is loaded. A strict `font-src 'self'` rules out font CDNs, and nothing is
self-hosted yet, so the stack leads with genuinely characterful faces that ship with macOS
and Windows and degrades to Georgia — which is still a real typeface with real colour, not
a system UI sans.

**Self-hosting a display face is the single upgrade this design would take.** Drop a
subset `.woff2` in `public/fonts/`, add an `@font-face` in `lib/styles/00-tokens.css`, and
put it at the head of `--font-display`. The CSP already allows `font-src 'self'`.

The scale is a fluid ratio from `--step--2` to `--step-5`, all `clamp()`. Headings are
`font-weight: 400` — the serif has enough presence without bolding, and bold Georgia is
coarse.

## Colour

| Token | Value | Use |
| --- | --- | --- |
| `--paper` | `#f7f3ea` | Page |
| `--paper-raised` | `#fffdf7` | Cards, panels, inputs |
| `--paper-sunk` | `#efe9db` | Alternating sections |
| `--ink` | `#191510` | Headings, the manifest strip, the footer |
| `--ink-body` | `#3a332a` | Body copy |
| `--ink-faint` | `#938876` | Mono micro-labels |
| `--rule` | `#ddd3bf` | The hairline — the most repeated element on the site |
| `--marine` | `#0d4f47` | Primary action, links, the hero's italic |
| `--rust` | `#9a4418` | Warnings, required markers, one accent per page at most |

Each division then overrides `--accent` and `--accent-wash` through a
`[data-division="…"]` block. Set the attribute on a wrapper — `Layout` puts it on `<main>`
— and cards, badges, ledger numerals and the card top-rule all pick it up.

This has to be attribute-driven, not inline: the CSP has no `unsafe-inline` for styles, so
a `style` attribute is ignored by the browser. See CLAUDE.md §1.

## Motifs

- **The hairline.** Sections are separated by a full-bleed rule, not by whitespace alone.
  It is what makes a long page read as one document rather than a stack of cards.
- **The manifest strip.** A black band above the masthead carrying the port code,
  coordinates and desk hours. No navigation, no marketing — it sets the register before
  anything else loads.
- **The division ledger.** Seven divisions as full-width rows with oversized serif index
  numerals in the division's accent, not seven cards in a grid. Seven of anything in a grid
  reads as a leftover.
- **Paper texture.** Two gradients on `body`: a warm bloom at the top and a 3 px repeating
  rule that reads as grain. Both are CSS, so there is no image request.
- **The diagonal grid.** Faint 58° hairlines behind the hero, masked to fade left —
  suggests a lading chart without becoming an illustration.
- **Tabular numerals.** Everywhere a number appears in a column.

## Motion

One page-load reveal, staggered by position (`.reveal-group > *:nth-child(n)` with
`animation-delay`), plus hover states on links, cards and ledger rows. That is all.

It is CSS-only by design. A scroll observer would mean shipping JavaScript to pages that
otherwise ship none, for an effect that a 40 ms stagger already delivers. Everything is
wrapped in `prefers-reduced-motion: no-preference`, and the reduce branch flattens
durations globally.

## Stylesheet order

The build sorts CSS by absolute path, so filenames are the cascade:

```
lib/styles/00-tokens.css       custom properties, per-division accents
lib/styles/10-base.css         element defaults, utilities
lib/styles/20-layout.css       shell, sections, grids, reveal
lib/styles/30-chrome.css       manifest strip, masthead, nav, footer, breadcrumbs
lib/styles/40-components.css   buttons, badges, spec tables, cards, notes, stats
lib/styles/50-catalog.css      ledger, division hero, filters, pager, product page
lib/styles/60-forms.css        inputs, the quote builder, the badge, the drawer
lib/styles/70-pages.css        hero, markets, timeline, steps, contact, CTA, errors
```

Keep everything in `lib/styles/`. A stylesheet in `islands/` sorts *before* `lib/` and
silently reorders the cascade.

Development keeps the bundle readable with source-file comments; production minifies and
content-hashes it, which is what makes a year-long cache header safe.

### Runtime values

Nothing here needs one — every style in this site is a static class. If that changes, the
tool is an island: the client renderer applies `style={{ … }}` through the CSSOM, which CSP
does not govern. It does **not** work in `routes/`, where the server would emit an
attribute the browser discards. See CLAUDE.md §1.

## Naming

Loose BEM: `.block`, `.block__element`, `.block--modifier`. There are no CSS Modules — the
server and browser renderers would have to agree on generated class names, and they do not.
A block prefix is the scoping mechanism.

## Accessibility

- Skip link, visible on focus.
- `:focus-visible` outlines everywhere, never removed.
- `aria-current="page"` on nav and pagination; `aria-pressed` on the add-to-quote toggle.
- Cards use a stretched pseudo-element on the title link, so the whole card is clickable
  but only one element is in the tab order.
- Colour is never the only signal — the add-to-quote button changes its **label**, not just
  its colour.
- Every `<Image>` carries real alt text; the framework refuses to render one without it.

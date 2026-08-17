# CLAUDE.md

Guidance for Claude Code (and anyone else) working in this repository.

## What this is

**Anvaya Overseas** — a quote-only B2B export catalogue. Seven divisions, 42 categories,
126 product lines. Buyers browse specifications, build a request, and send it; there is no
pricing, no cart, no checkout and no user account anywhere in the product.

Built on [Stoneware](https://github.com/stoneware-dev/stoneware-core) **0.1.7** — a
Bun-native, server-first framework where HTML is the default and JavaScript is opt-in.

```sh
bun install
bun run dev        # dev server with hot reload, port 3000 (falls through if busy)
bun run check      # typecheck + production build — run this before saying you are done
bun run routes     # print the route table in match order
bun run export     # prerender; reports skipped routes and dangling links
```

### If you see an error naming a component

0.1.7 attributes render errors to the component that caused them:

```
Cannot render a plain object with keys: id, title, price
  in <span>
  in <Price>
  in <ProductCard>
  in <Home>
```

Read the innermost frame. It means something interpolated an object where a string belonged
— `{data}` instead of `{data.name}`. The renderer also describes Dates ("suggest
formatting"), Maps and Sets, and names class instances.

## The one rule that shapes everything

**A file under `routes/` never ships JavaScript. A file under `islands/` always does.**

That is decided by location, not by a directive, so there is no way to make a page
interactive by accident. Before adding an island, check whether the feature can be a link,
a `<form method="get">`, or a CSS-only interaction — on this site, most of them can.

Current budget: **five islands, ~3.5 kB total, uncompressed.** Most pages ship the lazy
hydration runtime and nothing else. If a change pushes that up, it needs a reason.

## Layout

```
routes/          server-rendered pages and actions — never bundled for the browser
  index.tsx                       /
  divisions/index.tsx             /divisions
  divisions/[division].tsx        /divisions/:division
  divisions/[division]/[category].tsx
  products/index.tsx              /products  (server-side filtering via query string)
  products/[sku].tsx              /products/:sku
  quote/index.tsx                 /quote     (the form)
  quote/submit.ts                 /quote/submit  (POST handler)
  quote/sent.tsx                  /quote/sent    (acknowledgement)
  markets.tsx  capabilities.tsx  about.tsx  contact.tsx
  _404.tsx  _500.tsx  sitemap.xml.ts  robots.txt.ts

islands/         the only client JavaScript on the site
  QuoteBadge.tsx    header count            client:idle
  MobileNav.tsx     drawer toggle           client:idle
  AddToQuote.tsx    add/remove one line     client:visible on cards, client:load on a product page
  QuoteBuilder.tsx  the line items on /quote  client:load
  ClearQuote.tsx    empties the list after a successful send

lib/
  catalog/         the content model and every query against it
    types.ts       Division / Category / Product
    divisions/*.ts one file per division — this is where products live
    index.ts       indexes, search, facets, pagination
  quote/           the enquiry pipeline
    types.ts       shapes shared by browser and server
    list.ts        browser-side list (localStorage + one signal) — islands only
    validate.ts    server-side parsing and validation
    store.ts       where a submission is written
  ui/              shared server components (Layout, Masthead, Footer, pieces)
  styles/          all CSS, numerically prefixed — see below
  catalog/ markets.ts seo.ts site.ts

public/          served as-is: SVG plates, favicon, mark
docs/            longer-form notes; start with docs/ARCHITECTURE.md
```

## Non-obvious constraints

These are the things that will bite you. Each one is load-bearing.

### 1. Inline `style` attributes do not work in `routes/`

The default CSP is `style-src 'self'` with no `unsafe-inline`, which blocks style
**attributes**, not just `<style>` blocks. Anything dynamic in a server-rendered page must
be class- or attribute-driven.

Per-division accent colours come from `[data-division="..."]` blocks at the bottom of
`lib/styles/00-tokens.css`. Set `data-division` on a wrapper and the subtree inherits the
accent.

The exception is **islands**: the client renderer applies `style={{ … }}` through the CSSOM
(`element.style.setProperty`), which CSP does not govern at all, so a runtime value works
there. Numeric values get `px` unless the property is unitless. The server renderer warns
if it sees a style prop, because on that side it would emit an attribute the browser
ignores. Nothing in this repository needs one — all styling is static classes — but that is
the rule if it ever does.

### 2. An island must render exactly one root element

That element carries the hydration marker. `MobileNav` wraps its toggle and its drawer in
one `<div class="mobile-nav">` for this reason, and that wrapper is `display: contents` so
it does not disturb the masthead's flex layout.

### 3. A route is a page **or** an action, never both

The router classifies a module by its exports: if it exports any HTTP method handler, the
default export is never called. That is why `/quote` (the form) and `/quote/submit` (the
POST handler) are two files.

### 4. Pages cannot set response headers, and middleware cannot wrap a response

So there is no flash-cookie pattern available. A rejected quote submission redirects to
`/quote?fix=company,email` — **field names only**. Values are deliberately not echoed
through the URL: query strings land in browser history and server access logs, and an email
address does not belong in either. The buyer's Back button restores what they typed, and
the line items come back on their own because they live in `localStorage`.

### 5. CSS cascade order is filename order

The build globs `**/*.css` under `routes/`, `islands/` and `lib/`, sorts by absolute path,
and concatenates. Keep **all** CSS in `lib/styles/` with numeric prefixes
(`00-tokens`, `10-base`, `20-layout`, `30-chrome`, `40-components`, `50-catalog`,
`60-forms`, `70-pages`). Putting a stylesheet in `islands/` would sort it *before*
`lib/` and silently reorder the cascade.

### 6. Quantity edits must not republish the list

`lib/quote/list.ts` exports `setQuantity`, which mutates in place and skips the signal
assignment on purpose. Publishing would rebuild every row while the buyer is moving
between quantity fields, replacing the input under their cursor. The DOM already shows what
they typed; only storage needs catching up. `add`, `remove` and `clear` publish normally.

The quantity itself travels as an ordinary `qty:<SKU>` form field, and the server merges it
over the hidden `lines` JSON. Do not move quantity into the reactive payload.

### 7. `og:image` dimensions must match the file

`openGraphDefaults()` takes a whole `SocialImage`, not a path — division plates are
800×600 and the default is 1200×630. Passing a path alone would advertise the wrong size.

## Conventions

- **Adding a product** is a data edit: open the right `lib/catalog/divisions/*.ts` and add
  to a category's `products` array. SKUs must be unique — `lib/catalog/index.ts` throws at
  module load if they are not. The sitemap, search, facets and pagination pick it up with
  no further change. See `docs/CONTENT-MODEL.md`.
- **Every page exports `head()`** and calls the framework's `seo()`. Pass `canonical` built
  from `siteURL()`, and structured data through `jsonLd`. See `lib/seo.ts`.
- **Every dynamic route exports `staticPaths()`**, deriving its list from the catalogue.
  Without it `stoneware export` skips the route and every link into it dangles. All three
  (`[division]`, `[category]`, `[sku]`) have one; a new dynamic route needs one too.
- **Extend the CSP, never retype it.** `stoneware.config.ts` takes an object
  (`csp: { scriptSrc: [...] }`) that adds to the defaults. Passing a string replaces the
  whole policy, and a policy retyped by hand is a policy with a directive missing.
- **Never invent a price.** Product structured data deliberately omits `offers` — an offer
  without a price is invalid, and claiming one would misrepresent the business.
- **Filtered catalogue views are `noindex`** and disallowed in `robots.txt`; they are slices
  of pages already in the sitemap.
- Prose is British-English, plain, and specific. No marketing superlatives — the buyers
  reading this skim for numbers.

## Before you say it works

```sh
bun run check
```

Then exercise the quote flow, because it is the only write path in the product: add a line
from `/products`, confirm the header badge increments, submit the form on `/quote`, and
check that `data/quotes.jsonl` has the line items **with quantities**. Both bugs found
during the initial build were in exactly that path — one where the builder sat outside the
`<form>`, one where the generated reference overwrote the buyer's own.

`data/` holds real buyer contact details and is gitignored. Never commit it.

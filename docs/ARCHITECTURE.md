# Architecture

How a request becomes a page, where the JavaScript is, and why there is so little of it.

## The request path

```
request
  → static assets                 public/ and .stoneware/static/ served directly
  → CSRF verification             before anything project-owned runs
  → route match                   routes/ via Bun.FileSystemRouter conventions
  → page component or action      page returns markup; action returns a Response
  → head() runs                   after the body, so <Image priority> preloads are known
  → document assembly             shell + preloads + head + hashed stylesheet + island payload
  → security headers              single exit point, applied to everything including errors
```

Two consequences worth internalising:

- **CSRF runs before project code.** Nothing in this repository can weaken it, and nothing
  has to remember to check it. `/quote/submit` receives only requests that already passed.
- **Security headers are applied at one exit.** There is no `next()` and no way to wrap a
  finished response, which is also why the quote flow uses redirects rather than a flash
  cookie (see [QUOTE-FLOW.md](QUOTE-FLOW.md)).

## Where the JavaScript is

Almost nowhere. A file under `routes/` is never handed to the bundler; a file under
`islands/` always is. Location decides it, so a page cannot become interactive by accident.

| Island | Job | Hydration | Size |
| --- | --- | --- | --- |
| `QuoteBadge` | Header count of the quote list | `client:idle` | ~391 B |
| `MobileNav` | Narrow-viewport drawer | `client:idle` | ~763 B |
| `AddToQuote` | Add/remove one line | `client:visible` on cards, `client:load` on a product page | ~555 B |
| `QuoteBuilder` | The line items on `/quote` | `client:load` | ~1.5 kB |
| `ClearQuote` | Empties the list after a successful send | `client:load` | ~300 B |

Plus a ~45 B lazy-hydration runtime, shared. Signals and the DOM helpers are hoisted into a
shared chunk, so a page with three islands downloads that code once.

The hydration strategy lives on the **usage site**, not the island definition. `AddToQuote`
is `client:visible` in a catalogue grid — twelve cards fetch one chunk and wake as they
scroll in — and `client:load` in the quote panel of a product page, where it is the primary
action above the fold. Same component, written once.

### What is deliberately not an island

- Navigation — plain anchors. A nav that needs JavaScript to navigate is broken.
- Catalogue filtering — a `<form method="get">`. Every result view is a real, bookmarkable,
  forwardable URL, and it works with scripting off.
- Pagination — plain links carrying the filters forward.
- Page-load reveals — CSS `animation-delay` staggered by `:nth-child`, not a scroll
  observer.
- Accordions, tabs, carousels — none exist. The content did not need them.

## State that crosses islands

`lib/quote/list.ts` exports a single `signal`. Every island imports the same module, and
because the build has code splitting on, they share **one module instance** rather than
each getting a private copy. That is what makes the header badge update when a button three
sections down the page is clicked.

Two mechanisms keep it coherent:

- **The signal** updates islands in this module's dependency graph immediately.
- **A `window` event plus the `storage` event** cover islands that hydrate later, and a
  second browser tab holding the same list.

The list never reaches the server until the buyer submits. There is no session, no cookie
and no row in a database backing it — which is why the site needs no account system.

## Data

The catalogue is plain TypeScript, one file per division under `lib/catalog/divisions/`.
`lib/catalog/index.ts` builds its indexes once at module load and exposes every query the
site makes: lookup by SKU, filtering, facets, pagination, related lines.

A few hundred objects in the server process means a lookup is a `Map` hit. There is no
database here to be slow. If one is added later, the signatures in `lib/catalog/index.ts`
are the seam — nothing outside that module reaches into the division files.

Duplicate SKUs throw at module load rather than at request time: a duplicate would make
`/products/[sku]` resolve to whichever copy was indexed last and attach the wrong
specification to a quote line.

## Styling

All CSS lives in `lib/styles/`, numerically prefixed. The build globs `**/*.css` under
`routes/`, `islands/` and `lib/`, sorts by absolute path, concatenates and content-hashes
the result, then injects one `<link>`. No page writes that link, and no page can forget it.

The sort is why everything is in `lib/styles/` — a stylesheet in `islands/` would sort
ahead of `lib/` and quietly reorder the cascade.

See [DESIGN.md](DESIGN.md) for the system itself.

## Security posture

Inherited from the framework, unmodified:

| Control | Value |
| --- | --- |
| CSP | `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` |
| Escaping | Every interpolation, automatically. `raw()` and `dangerouslySetInnerHTML` are unused in this repository. |
| CSRF | Verified on every mutating request, ahead of project code |
| Headers | `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin` |

The policy has no `unsafe-inline` for styles, which blocks style **attributes** as well as
`<style>` blocks. See CLAUDE.md §1 for how dynamic styling is handled instead.

To allow a third party — analytics, a payment widget — extend the policy rather than
replacing it:

```ts
// stoneware.config.ts
csp: {
  scriptSrc: ["https://plausible.io"],
  connectSrc: ["https://plausible.io"],
}
```

Each list is added to the default, so `object-src 'none'`, `base-uri 'self'` and
`frame-ancestors 'none'` survive. Passing a string replaces the whole policy, which is how
a directive goes missing. Sources containing a semicolon, comma or whitespace are rejected
at config load rather than silently truncating the policy.

## Verifying a change

```sh
bun run check      # typecheck + build
bun run routes     # confirm the route table if you added or moved a file
```

Then exercise the quote flow by hand — it is the only write path in the product.

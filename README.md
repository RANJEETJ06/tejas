# Anvaya Overseas

A quote-only B2B export catalogue: seven divisions, 42 categories, 126 product lines, and
exactly one way to transact — a quote request.

There is no pricing, no cart, no checkout and no user account. Buyers browse
specifications, collect the lines they want costed, and send them as one enquiry. A landed
price depends on volume, port, packing, incoterm and — for metals and crops — the rate on
the day, so publishing a number would be wrong for most buyers and misleading for the rest.

Built with [Stoneware](https://github.com/stoneware-dev/stoneware-core) **0.1.7**, a
Bun-native, server-first framework. Most pages ship **zero bytes of JavaScript**; the whole
site's client code is five islands totalling about 3.5 kB uncompressed.

## Running it

```sh
bun install
bun run dev
```

| Script | What it does |
| --- | --- |
| `bun run dev` | Dev server with hot reload |
| `bun run build` | Production build — server bundle, island chunks, hashed stylesheet |
| `bun run start` | Run the production bundle |
| `bun run build:vercel` | Build plus Vercel's entrypoint, copying chunks to `public/_stoneware/` |
| `bun run export` | Prerender 185 pages to static HTML (see the caveat below) |
| `bun run typecheck` | `tsc --noEmit` |
| `bun run check` | Typecheck, then build |
| `bun run routes` | Print the route table in match order |

Requires **Bun ≥ 1.3**. The framework is built on `Bun.serve`, `Bun.build`,
`Bun.escapeHTML`, `Bun.CSRF` and `Bun.FileSystemRouter` — it is Bun-native, not Node.

## Configuration

`.env` is generated on scaffold with a unique `STONEWARE_CSRF_SECRET` and is gitignored;
`.env.example` is the tracked template.

| Variable | Purpose |
| --- | --- |
| `STONEWARE_CSRF_SECRET` | Signs CSRF tokens. Required in production; rotating it invalidates every outstanding token immediately. |
| `SITE_URL` | Public origin. Canonical links, `og:image` and the sitemap are built from it. Defaults to `http://localhost:3000`. |
| `QUOTE_LOG` | Where submitted enquiries are appended. Defaults to `data/quotes.jsonl`. |
| `PORT` / `HOST` | Overrides `stoneware.config.ts`. |

Behind a TLS-terminating proxy (Render, Railway, Fly, nginx), uncomment `trustProxy` in
`stoneware.config.ts` so request URLs report `https://`.

## Layout

```
routes/     Server-rendered pages and actions. Never ships JavaScript.
islands/    Interactive components. The only place client JS originates.
lib/        Catalogue data, quote pipeline, UI components, styles.
public/     Static assets, served as-is.
docs/       Longer-form notes — start with docs/ARCHITECTURE.md.
```

## Documentation

| Document | Covers |
| --- | --- |
| [CLAUDE.md](CLAUDE.md) | Working conventions and the seven non-obvious constraints |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How a request becomes a page, and where the JavaScript is |
| [docs/CONTENT-MODEL.md](docs/CONTENT-MODEL.md) | Adding a product, category or division |
| [docs/DESIGN.md](docs/DESIGN.md) | The design system, tokens and type scale |
| [docs/QUOTE-FLOW.md](docs/QUOTE-FLOW.md) | The enquiry pipeline end to end |
| [docs/SEO.md](docs/SEO.md) | Metadata, structured data, sitemap and crawl policy |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Shipping it, and the known limitations |

## Known limitations

- **`og:image` is an SVG.** Most social networks will not render SVG previews. Export
  `public/img/og-default.svg` to a 1200×630 PNG and point `SOCIAL_IMAGE` at it before
  launch. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
- **Fonts are system stacks.** A strict `font-src 'self'` rules out font CDNs, and no
  display face is self-hosted yet. The stack leads with genuinely characterful faces
  (Iowan Old Style, Palatino) and degrades to Georgia.
- **Enquiries are written to a JSONL file.** That is deliberate for a desk that answers by
  email, but it does not survive an ephemeral filesystem. Swap `lib/quote/store.ts` for a
  database or an SMTP send before deploying somewhere without a persistent disk.
- **This site needs a server; it is not a static site.** `bun run export` writes 185 pages,
  but skips `/quote` (it renders a CSRF token) and `/quote/submit` (a server action) — and
  every page links to `/quote`. Deploy it as a Bun server. See
  [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
- **All content is fictional.** The company, addresses, phone number and email are invented
  for this build. Replace `lib/site.ts` before this goes anywhere public.

## Licence

Private. Content and code are for this project only.

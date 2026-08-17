# Deployment

## Build and run

```sh
bun install --production=false
bun run check          # typecheck, then build
bun run start          # serves .stoneware/server.js
```

The build emits a server bundle with every route inlined, so `routes/` need not exist at
runtime. That is what lets the output run in a scratch container.

Requires **Bun ≥ 1.3** on the host. There is no Node fallback — the framework is built on
`Bun.serve`, `Bun.build`, `Bun.escapeHTML`, `Bun.CSRF` and `Bun.FileSystemRouter`.

## Environment

| Variable | Required | Notes |
| --- | --- | --- |
| `STONEWARE_CSRF_SECRET` | **Yes** | A production build refuses to start without it. Rotating it invalidates every outstanding token immediately — there is no rolling window, so expect in-flight form submissions to fail once. |
| `SITE_URL` | **Yes** | e.g. `https://anvaya-overseas.example`. Canonical links, `og:image` and the sitemap are built from it. Leaving it unset publishes `http://localhost:3000` into your metadata. |
| `QUOTE_LOG` | Recommended | Absolute path on a persistent volume. Defaults to `data/quotes.jsonl` relative to the working directory. |
| `PORT`, `HOST` | Optional | Override `stoneware.config.ts`. Default host in production is `0.0.0.0`, which platform health checks require. |

Behind a TLS-terminating proxy — Render, Railway, Fly, nginx — uncomment `trustProxy` in
`stoneware.config.ts`:

```ts
trustProxy: "proto",   // trusts only the scheme; safe anywhere
```

Use `true` only when something you control sets the forwarded host header.

## Before launch

These are real blockers, not polish.

### 1. Replace the fictional content

Everything in `lib/site.ts` is invented for this build: the company name, the legal entity,
the address, the phone number and the email domain (`.example`, which is reserved and will
never resolve). Replace all of it. The same applies to the statistics in `STATS` and the
history in `routes/about.tsx`.

### 2. Convert the social image to PNG

`public/img/og-default.svg` is 1200×630 and correct, but **most social networks will not
render an SVG preview**. Export it to PNG and repoint `SOCIAL_IMAGE` in `lib/seo.ts`:

```ts
export const SOCIAL_IMAGE: SocialImage = {
  src: "/img/og-default.png",
  width: 1200,
  height: 630,
};
```

The framework does not resize or re-encode images — Bun ships no image codec, and pulling
one in would mean a platform-specific binary. Use any tool you like; it is a one-off.

The same applies to the seven division plates if you want per-division cards to preview.

### 3. Replace the quote store

`lib/quote/store.ts` appends to a JSONL file. That is genuinely enough for a desk that
answers by email, but it does not survive an ephemeral filesystem — on Render, Fly or a
container that restarts, submissions are lost.

`record()` is the only function in the project that touches the filesystem. Swap its body
for an SMTP send, a CRM webhook, or a database insert. Nothing else changes.

If you keep the file, mount a persistent volume and point `QUOTE_LOG` at it.

### 4. Handle the enquiry data properly

`data/quotes.jsonl` holds names, emails, phone numbers and company details. It is
gitignored. Decide on retention, restrict access to it, and make sure whatever you replace
it with is covered by the privacy statement the contact and quote pages make — *"We use
these details to answer your enquiry and nothing else."* That statement is currently true.
Keep it true.

## Vercel

```sh
bun run build:vercel     # stoneware build --target vercel
```

This emits Vercel's Bun-preset entrypoint **and copies the built client chunks into
`public/_stoneware/`**. That copy is not cosmetic: a platform that builds a function by
tracing imports does not carry `.stoneware/static/` along with it, so without the copy the
pages render but arrive unstyled and the islands 404. `public/_stoneware/x.js` is served at
`/_stoneware/x.js`, which is exactly the URL the markup already points at.

The directory is emptied before each copy — chunk filenames carry content hashes, so stale
ones would otherwise accumulate — and it is gitignored as build output. Assets that fall
through to `public/` keep their immutable cache headers because they are still hashed.

## Static export

```sh
bun run export
```

**This site cannot be fully deployed as static files.** The export writes 185 pages —
home, all 7 divisions, all 42 categories, all 126 products, and the content pages — but
`/quote` is skipped because it renders a CSRF token, and `/quote/submit` is skipped because
it is a server action.

Since every page's call to action links to `/quote`, the exporter reports 183 dangling
links. That is the diagnostic working correctly, not a bug to route around: the one thing
this site exists to do requires a server. **Deploy it as a Bun server.**

The export remains useful for previewing content, and for a CDN mirror if you also host the
form elsewhere. If you go that route, repoint the CTA in `lib/ui/pieces.tsx` at a hosted
form service or a `mailto:` link — then the export is clean.

```sh
bunx stoneware export --strict    # exit 1 on any skipped route or dangling link
```

Do not put `--strict` in CI for this project as it stands; it will always fail on `/quote`.
It is the right flag once the CTA points somewhere exportable.

Two further notes:

- **The CSP becomes a `<meta>` tag.** A directory of static files carries no response
  headers, so the framework embeds the policy and writes a `_headers` file (Netlify and
  Cloudflare Pages read it). `frame-ancestors`, `report-uri` and `sandbox` are ignored in
  meta form and are dropped — configure them on the host.
- **Dynamic routes need `staticPaths()`.** All three of this site's dynamic routes export
  one, derived from the catalogue, so adding a product exports its page automatically.

## Health check

`GET /` returns 200 and is cheap — the catalogue is in-process, so there is no database to
warm. Point the platform's health check there.

## What to watch

- `[quote] …` lines in stdout — one per accepted submission, with the reference, company,
  destination, line count and reply address.
- `[quote] failed to record submission` — a write failure. The buyer was redirected back
  rather than shown a false acknowledgement, so the enquiry is lost unless they resend.
  This should page someone.

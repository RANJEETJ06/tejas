# SEO

The framework ships a `seo()` helper that emits exactly the tags it is given and nothing
for the fields it is not. `lib/seo.ts` layers the site-wide constants on top so they are
not retyped on every page and cannot drift apart.

## Per-page metadata

Every page exports `head()`. It runs **after** the body renders, in the same context, so it
can await data and see the preloads `<Image priority>` registered.

```tsx
export function head({ params }: PageProps) {
  const entry = getEntry(params.sku ?? "");
  if (!entry) return null;

  const canonical = siteURL(`/products/${entry.product.sku}`);

  return seo({
    title: `${entry.product.name} (${entry.product.sku}) — ${SITE.name}`,
    description: entry.product.summary,
    canonical,
    themeColor: THEME_COLOR,
    openGraph: {
      ...openGraphDefaults(divisionSocialImage(entry.division)),
      type: "website",
      url: canonical,
    },
    robots: { index: true, follow: true, maxImagePreview: "large" },
    jsonLd: [productJsonLd(entry), breadcrumbJsonLd([...])],
  });
}
```

A `<title>` here **replaces** the default rather than joining it. `head()` returning `null`
for a missing record is fine — the page then calls `notFound()` and the 404 supplies its
own.

## Three audiences, three mechanisms

| Protocol | Read by | Option |
| --- | --- | --- |
| Open Graph | Facebook, Instagram, LinkedIn, WhatsApp, Slack, Discord, Telegram, Pinterest, iMessage | `openGraph` |
| `twitter:*` | X — still reads the old prefix; an `x:` tag would be ignored | `x` |
| schema.org | Google rich results | `jsonLd` |

There is no per-network option list because there is no per-network protocol.

## Structured data

| Helper | Emitted on | Notes |
| --- | --- | --- |
| `organizationJsonLd()` | Home only | Google consolidates on the one at the site root; repeating it just grows every response |
| `breadcrumbJsonLd()` | Every page with a trail | One of the few schema types with a visible payoff — it renders in the result |
| `productJsonLd()` | `/products/[sku]` | **No `offers` block** |
| `divisionJsonLd()` | `/divisions/[division]` | `CollectionPage` |

### Why product data has no offers

This is a quote-only catalogue. An offer without a price is invalid structured data, it
fails validation, and it would misrepresent how the business sells. Specifications go in
`additionalProperty` instead — grade, origin, packing, MOQ, lead time, HS code, incoterms.
That is honest and still gives Google something to work with.

**Do not add an `offers` block, a `price`, or a `priceRange` anywhere.**

## Crawl policy

| Surface | Policy | Why |
| --- | --- | --- |
| Home, divisions, categories, products, markets, capabilities, about, contact, quote | `index, follow` | Real content |
| `/products` with any query string | `noindex, follow` + `Disallow: /products?` | Every filter combination is a distinct URL over the same 126 products; enumerating them spends the crawl budget that should go on the product pages |
| `/quote/sent` | `noindex, follow` + disallowed | A dead end for a crawler and duplicate content for every buyer |
| `_404`, `_500` | `noindex` | Error responses also carry `Cache-Control: no-store` |

The unfiltered `/products` page links to everything, so nothing is unreachable.

## Sitemap

`routes/sitemap.xml.ts` is generated from the same data the pages render — 8 static paths,
7 divisions, 42 categories, 126 products. A hand-maintained list of 183 URLs is a list that
goes stale the first time someone adds a product.

Filtered views are absent for the reason above.

## Canonical URLs

Built from `siteURL()`, which reads `SITE_URL` and defaults to `http://localhost:3000`.
**Set `SITE_URL` in every non-local environment** — otherwise canonical links, `og:image`
and the sitemap all publish localhost.

Behind a TLS-terminating proxy, also uncomment `trustProxy` in `stoneware.config.ts` so
request URLs report `https://`.

## Images

Relative `og:image` paths are resolved to absolute against `canonical` — a relative one is
silently dropped by most crawlers, and the failure is invisible until someone shares a link.

`openGraphDefaults()` takes a whole `SocialImage`, not a path, because `og:image:width` and
`og:image:height` must describe the file actually referenced. Division plates are 800×600;
the default card is 1200×630. Passing a path alone would advertise the wrong dimensions and
networks would lay out a card for an image that does not exist.

> **Known limitation.** The default social image is an SVG, and most networks will not
> render SVG previews. Export it to a 1200×630 PNG and repoint `SOCIAL_IMAGE` in
> `lib/seo.ts` before launch. See [DEPLOYMENT.md](DEPLOYMENT.md).

## Checking it

```sh
curl -s localhost:3000/ | grep -o '<head>.*</head>'
curl -s localhost:3000/sitemap.xml | grep -c '<loc>'
curl -s localhost:3000/robots.txt
```

Then validate a product page's JSON-LD in Google's Rich Results Test. It should report a
valid `Product` with no offer warnings — an offer warning means someone added a price.

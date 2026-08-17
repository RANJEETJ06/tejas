import { notFound, seo, type PageProps } from "stoneware";
import { allProducts, getEntry, relatedTo } from "../../lib/catalog/index.ts";
import { MODE_LABEL } from "../../lib/catalog/types.ts";
import {
  breadcrumbJsonLd,
  divisionSocialImage,
  openGraphDefaults,
  productJsonLd,
  THEME_COLOR,
} from "../../lib/seo.ts";
import { SITE, siteURL } from "../../lib/site.ts";
import { Layout } from "../../lib/ui/Layout.tsx";
import { Breadcrumbs, CallToAction, Eyebrow, ProductCard, SpecTable } from "../../lib/ui/pieces.tsx";
import AddToQuote from "../../islands/AddToQuote.tsx";

/**
 * One page per SKU, for `stoneware export`.
 *
 * Uppercase, matching the SKUs the rest of the site links to. `getEntry` is
 * case-insensitive so a lowercased URL still resolves when a server is running,
 * but a static export writes literal files — so the case here has to be the
 * case the links use.
 */
export function staticPaths() {
  return allProducts().map(({ product }) => ({ sku: product.sku }));
}

export function head({ params }: PageProps) {
  const entry = getEntry(params.sku ?? "");
  if (!entry) return null;

  const { product, division, category } = entry;
  const canonical = siteURL(`/products/${product.sku}`);

  return seo({
    title: `${product.name} (${product.sku}) — ${SITE.name}`,
    description: product.summary,
    canonical,
    themeColor: THEME_COLOR,
    openGraph: {
      ...openGraphDefaults(divisionSocialImage(division)),
      type: "website",
      url: canonical,
    },
    robots: { index: true, follow: true, maxImagePreview: "large" },
    jsonLd: [
      productJsonLd(entry),
      breadcrumbJsonLd([
        { label: "Home", href: "/" },
        { label: "Divisions", href: "/divisions" },
        { label: division.short, href: `/divisions/${division.slug}` },
        { label: category.name, href: `/divisions/${division.slug}/${category.slug}` },
        { label: product.name, href: `/products/${product.sku}` },
      ]),
    ],
  });
}

export default function ProductPage({ params, url }: PageProps) {
  const entry = getEntry(params.sku ?? "");
  if (!entry) notFound();

  const { product, division, category } = entry;
  const related = relatedTo(product.sku, 3);

  return (
    <Layout path={url.pathname} division={division.slug}>
      <section class="section section--flush">
        <div class="shell shell--wide">
          <Breadcrumbs
            trail={[
              { label: "Home", href: "/" },
              { label: "Divisions", href: "/divisions" },
              { label: division.short, href: `/divisions/${division.slug}` },
              {
                label: category.name,
                href: `/divisions/${division.slug}/${category.slug}`,
              },
              { label: product.sku },
            ]}
          />

          <div class="product-hero">
            <div class="reveal">
              <span class="product-hero__sku">{product.sku}</span>
              <h1 class="product-hero__title">{product.name}</h1>
              <p class="product-hero__summary">{product.summary}</p>

              <div class="badge-row stack">
                <span class="badge badge--accent">{division.name}</span>
                <span class="badge">{category.name}</span>
                <span class="badge">{MODE_LABEL[product.mode]}</span>
              </div>
            </div>

            <aside class="quote-panel reveal">
              <p class="quote-panel__price">Priced on enquiry</p>
              <p class="quote-panel__why">
                Landed cost depends on your volume, port, packing and incoterm — and for this
                division, on conditions that move week to week. Add the line and tell us where it
                is going.
              </p>

              <AddToQuote
                client:load
                wide
                sku={product.sku}
                name={product.name}
                division={division.name}
              />

              <p class="stack">
                <a class="btn btn--ghost btn--full" href="/quote">
                  Go to quote request
                </a>
              </p>

              <div class="quote-panel__meta">
                MOQ {product.moq}
                <br />
                Lead time {product.leadTime}
                <br />
                <a href={`mailto:${SITE.email}?subject=Enquiry%20${product.sku}`}>
                  Email the desk about {product.sku}
                </a>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="shell shell--wide split">
          <div>
            <Eyebrow>Specification</Eyebrow>
            <h2>As it ships.</h2>
            <p class="prose stack">
              These are the values we contract against. Anything you need changed — pack size,
              grade, private label artwork — is a conversation, not an exception.
            </p>
            <div class="stack--loose">
              <SpecTable entry={entry} />
            </div>
          </div>

          <aside class="stack--loose">
            <div class="note">
              <p class="note__title">Before you order</p>
              <p>
                We send a pre-shipment sample from the producing lot on every new programme.
                Approving that sample is what fixes the specification.
              </p>
            </div>
            <div class="note">
              <p class="note__title">Documentation</p>
              <p>
                Invoice, packing list, bill of lading and certificate of origin are standard.
                Tell us your destination and we will add whatever else customs there requires.
              </p>
            </div>
            <div class="note note--warn">
              <p class="note__title">HS code {product.hsCode}</p>
              <p>
                Classification is indicative. Your customs broker has the final say, and duty is
                assessed on their classification rather than ours.
              </p>
            </div>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section class="section section--sunk">
          <div class="shell shell--wide">
            <Eyebrow>Related lines</Eyebrow>
            <h2>Often quoted together.</h2>
            <div class="grid grid--3 stack--loose">
              {related.map((other) => (
                <ProductCard entry={other} />
              ))}
            </div>
          </div>
        </section>
      )}

      <CallToAction
        title={`Get ${product.name} costed to your port.`}
        body="Send the volume, the destination and the incoterm you work on. We reply with a landed offer and a sample plan."
      />
    </Layout>
  );
}

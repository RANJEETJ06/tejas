import { notFound, seo, type PageProps } from "stoneware";
import { DIVISIONS, getCategory } from "../../../lib/catalog/index.ts";
import {
  breadcrumbJsonLd,
  divisionSocialImage,
  openGraphDefaults,
  THEME_COLOR,
} from "../../../lib/seo.ts";
import { SITE, siteURL } from "../../../lib/site.ts";
import { Layout } from "../../../lib/ui/Layout.tsx";
import {
  Breadcrumbs,
  CallToAction,
  Eyebrow,
  ProductCard,
  SpecTable,
} from "../../../lib/ui/pieces.tsx";

/**
 * Every division/category pair, for `stoneware export`.
 *
 * Both segments have to be filled in together — the exporter substitutes the
 * whole params object into the pattern in one pass, so a category cannot be
 * enumerated without the division it belongs to.
 */
export function staticPaths() {
  return DIVISIONS.flatMap((division) =>
    division.categories.map((category) => ({
      division: division.slug,
      category: category.slug,
    })),
  );
}

export function head({ params }: PageProps) {
  const found = getCategory(params.division ?? "", params.category ?? "");
  if (!found) return null;

  const { division, category } = found;
  const canonical = siteURL(`/divisions/${division.slug}/${category.slug}`);

  return seo({
    title: `${category.name} — ${division.name} — ${SITE.name}`,
    description: `${category.summary} ${category.products.length} export lines from ${SITE.name}, quoted to your port and incoterm.`,
    canonical,
    themeColor: THEME_COLOR,
    openGraph: {
      ...openGraphDefaults(divisionSocialImage(division)),
      type: "website",
      url: canonical,
    },
    robots: { index: true, follow: true },
    jsonLd: breadcrumbJsonLd([
      { label: "Home", href: "/" },
      { label: "Divisions", href: "/divisions" },
      { label: division.short, href: `/divisions/${division.slug}` },
      { label: category.name, href: `/divisions/${division.slug}/${category.slug}` },
    ]),
  });
}

export default function CategoryPage({ params, url }: PageProps) {
  const found = getCategory(params.division ?? "", params.category ?? "");
  if (!found) notFound();

  const { division, category } = found;
  const siblings = division.categories.filter((other) => other.slug !== category.slug);

  return (
    <Layout path={url.pathname} division={division.slug}>
      <section class="section section--flush">
        <div class="shell shell--wide">
          <Breadcrumbs
            trail={[
              { label: "Home", href: "/" },
              { label: "Divisions", href: "/divisions" },
              { label: division.short, href: `/divisions/${division.slug}` },
              { label: category.name },
            ]}
          />

          <div class="section-head">
            <div>
              <Eyebrow index={division.index}>{division.name}</Eyebrow>
              <h1>{category.name}</h1>
              <p class="prose prose--lead stack">{category.summary}</p>
            </div>
            <p class="section-head__aside">
              {category.products.length} lines in this category. Every one is quoted to your
              destination port — add what you need and send it as one request.
            </p>
          </div>

          <div class="grid grid--3 reveal-group">
            {category.products.map((product) => (
              <ProductCard entry={{ product, division, category }} />
            ))}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="shell shell--wide">
          <Eyebrow>Specifications side by side</Eyebrow>
          <h2>What differs between these lines.</h2>

          <div class="grid grid--2 stack--loose">
            {category.products.map((product) => (
              <div>
                <h3 class="card__title stack">
                  <a href={`/products/${product.sku}`}>{product.name}</a>
                </h3>
                <SpecTable entry={{ product, division, category }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {siblings.length > 0 && (
        <section class="section">
          <div class="shell shell--wide">
            <Eyebrow>Also in {division.name}</Eyebrow>
            <ul class="ticks">
              {siblings.map((other) => (
                <li>
                  <a href={`/divisions/${division.slug}/${other.slug}`}>{other.name}</a> —{" "}
                  {other.summary}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <CallToAction />
    </Layout>
  );
}

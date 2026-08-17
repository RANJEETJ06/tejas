import { Image, notFound, seo, type PageProps } from "stoneware";
import { DIVISIONS, getDivision, productsInDivision } from "../../lib/catalog/index.ts";
import {
  breadcrumbJsonLd,
  divisionJsonLd,
  divisionSocialImage,
  openGraphDefaults,
  THEME_COLOR,
} from "../../lib/seo.ts";
import { SITE, siteURL } from "../../lib/site.ts";
import { Layout } from "../../lib/ui/Layout.tsx";
import { Breadcrumbs, CallToAction, Eyebrow, ProductCard } from "../../lib/ui/pieces.tsx";

/**
 * Which pages `stoneware export` should prerender for this pattern.
 *
 * A `[division]` route cannot be enumerated on its own, so without this the
 * exporter skips it and every link to a division 404s on a static host. The
 * list comes from the catalogue, so a new division is exported the moment it is
 * added — there is nothing here to keep in step by hand.
 */
export function staticPaths() {
  return DIVISIONS.map((division) => ({ division: division.slug }));
}

export function head({ params }: PageProps) {
  const division = getDivision(params.division ?? "");
  if (!division) return null;

  const canonical = siteURL(`/divisions/${division.slug}`);

  return seo({
    title: `${division.name} — ${SITE.name}`,
    description: division.strapline + ". " + division.overview.slice(0, 150),
    canonical,
    themeColor: THEME_COLOR,
    openGraph: {
      ...openGraphDefaults(divisionSocialImage(division)),
      type: "website",
      url: canonical,
    },
    robots: { index: true, follow: true, maxImagePreview: "large" },
    jsonLd: [
      divisionJsonLd(division),
      breadcrumbJsonLd([
        { label: "Home", href: "/" },
        { label: "Divisions", href: "/divisions" },
        { label: division.name, href: `/divisions/${division.slug}` },
      ]),
    ],
  });
}

export default function DivisionPage({ params, url }: PageProps) {
  const division = getDivision(params.division ?? "");
  if (!division) notFound();

  const total = productsInDivision(division.slug).length;

  return (
    <Layout path={url.pathname} division={division.slug}>
      <section class="section section--flush">
        <div class="shell shell--wide">
          <Breadcrumbs
            trail={[
              { label: "Home", href: "/" },
              { label: "Divisions", href: "/divisions" },
              { label: division.short },
            ]}
          />

          <div class="division-hero">
            <div class="reveal">
              <span class="division-hero__index">Division {division.index}</span>
              <h1>{division.name}</h1>
              <p class="prose prose--lead stack">{division.strapline}.</p>
              <p class="prose stack">{division.overview}</p>
              <p class="stack">
                <a class="btn btn--primary" href={`/products?division=${division.slug}`}>
                  Browse {total} lines
                </a>
              </p>
            </div>

            <div class="division-hero__plate reveal">
              <Image
                src={division.image}
                width={800}
                height={600}
                alt={`Illustrative plate for the ${division.name} division`}
                priority
              />
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="shell shell--wide">
          <Eyebrow>What sets this desk apart</Eyebrow>
          <ul class="ticks">
            {division.highlights.map((highlight) => (
              <li>{highlight}</li>
            ))}
          </ul>
        </div>
      </section>

      {division.categories.map((category) => (
        <section class="section section--tight">
          <div class="shell shell--wide">
            <div class="category-head" id={category.slug}>
              <h2 class="category-head__title">
                <a href={`/divisions/${division.slug}/${category.slug}`}>{category.name}</a>
              </h2>
              <span class="category-head__count">
                {category.products.length} lines · {category.summary}
              </span>
            </div>

            <div class="grid grid--3">
              {category.products.map((product) => (
                <ProductCard entry={{ product, division, category }} />
              ))}
            </div>
          </div>
        </section>
      ))}

      <CallToAction
        title={`Quoting ${division.name.toLowerCase()}?`}
        body="Send the lines you want priced with your destination port and volume. The desk that sources them writes the offer."
      />
    </Layout>
  );
}

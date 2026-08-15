import { seo, type PageProps } from "stoneware";
import { CATEGORY_COUNT, DIVISIONS, PRODUCT_COUNT } from "../../lib/catalog/index.ts";
import { breadcrumbJsonLd, openGraphDefaults, THEME_COLOR } from "../../lib/seo.ts";
import { SITE, siteURL } from "../../lib/site.ts";
import { Layout } from "../../lib/ui/Layout.tsx";
import { Breadcrumbs, CallToAction, Eyebrow } from "../../lib/ui/pieces.tsx";

const TRAIL = [
  { label: "Home", href: "/" },
  { label: "Divisions", href: "/divisions" },
];

export function head() {
  return seo({
    title: `Divisions — ${SITE.name}`,
    description:
      `Seven export divisions across ${CATEGORY_COUNT} categories and ${PRODUCT_COUNT} product ` +
      "lines: agro and fresh produce, spices, dairy, fashion, jewellery, home essentials and electricals.",
    canonical: siteURL("/divisions"),
    themeColor: THEME_COLOR,
    openGraph: { ...openGraphDefaults(), type: "website" },
    robots: { index: true, follow: true },
    jsonLd: breadcrumbJsonLd(TRAIL),
  });
}

export default function DivisionsIndex({ url }: PageProps) {
  return (
    <Layout path={url.pathname}>
      <section class="section section--flush">
        <div class="shell shell--wide">
          <Breadcrumbs trail={[{ label: "Home", href: "/" }, { label: "Divisions" }]} />

          <div class="section-head">
            <div>
              <Eyebrow>01 — 07</Eyebrow>
              <h1>Seven divisions.</h1>
              <p class="prose prose--lead stack">
                Each one is run as its own trading desk, with its own sourcing base and its own
                compliance file. Pick the division you buy from and the categories underneath it
                are the ones we actually stock and ship.
              </p>
            </div>
            <p class="section-head__aside">
              {CATEGORY_COUNT} categories · {PRODUCT_COUNT} product lines · {DIVISIONS.length}{" "}
              divisions
            </p>
          </div>

          <div class="ledger">
            {DIVISIONS.map((division) => (
              <article class="ledger__row" data-division={division.slug}>
                <span class="ledger__index">{division.index}</span>
                <div>
                  <h2 class="ledger__title">
                    <a href={`/divisions/${division.slug}`}>{division.name}</a>
                  </h2>
                  <p class="ledger__strapline">{division.strapline}</p>
                </div>
                <ul class="ledger__categories">
                  {division.categories.map((category) => (
                    <li>{category.name}</li>
                  ))}
                </ul>
                <span class="ledger__meta">
                  {division.categories.length} categories
                </span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CallToAction
        title="Not sure which desk you need?"
        body="Describe what you are buying and where it is going. We will route it to the right division and come back with a costed offer."
      />
    </Layout>
  );
}

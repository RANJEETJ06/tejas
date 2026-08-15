import { seo, type PageProps } from "stoneware";
import {
  DIVISIONS,
  PRODUCT_COUNT,
  categoryFacets,
  certificationFacets,
  incotermFacets,
  searchPaged,
  type CatalogQuery,
} from "../../lib/catalog/index.ts";
import { breadcrumbJsonLd, openGraphDefaults, THEME_COLOR } from "../../lib/seo.ts";
import { SITE, siteURL } from "../../lib/site.ts";
import { Layout } from "../../lib/ui/Layout.tsx";
import { Breadcrumbs, CallToAction, Eyebrow, Pager, ProductCard } from "../../lib/ui/pieces.tsx";

export function head({ url }: PageProps) {
  const filtered = url.search !== "";

  return seo({
    title: `Catalogue — ${SITE.name}`,
    description:
      `Search ${PRODUCT_COUNT} export lines by division, incoterm and certification. ` +
      "Quote-only: add what you need and send it as one request.",
    canonical: siteURL("/products"),
    themeColor: THEME_COLOR,
    openGraph: { ...openGraphDefaults(), type: "website" },
    // A filtered view is a slice of the same catalogue. Indexing every
    // combination would spend the crawl budget on near-duplicates, so filtered
    // pages stay out of the index and pass their links on.
    robots: { index: !filtered, follow: true },
    jsonLd: breadcrumbJsonLd([
      { label: "Home", href: "/" },
      { label: "Catalogue", href: "/products" },
    ]),
  });
}

export default function Catalogue({ url }: PageProps) {
  const query: CatalogQuery = {
    q: param(url, "q"),
    division: param(url, "division"),
    category: param(url, "category"),
    incoterm: param(url, "incoterm"),
    certification: param(url, "certification"),
  };

  const page = Number.parseInt(url.searchParams.get("page") ?? "1", 10) || 1;
  const result = searchPaged(query, page);

  const categories = categoryFacets(query.division);
  const active = describeFilters(query);

  return (
    <Layout path={url.pathname} division={query.division}>
      <section class="section section--flush">
        <div class="shell shell--wide">
          <Breadcrumbs trail={[{ label: "Home", href: "/" }, { label: "Catalogue" }]} />

          <div class="section-head">
            <div>
              <Eyebrow>{PRODUCT_COUNT} lines</Eyebrow>
              <h1>Catalogue</h1>
              <p class="prose prose--lead stack">
                Filter by division, shipping term or certification. Nothing is priced here — add
                the lines you want costed and send them as one request.
              </p>
            </div>
            <p class="section-head__aside">
              Filters are ordinary links, so any view you reach can be bookmarked or forwarded to
              a colleague exactly as you see it.
            </p>
          </div>

          <div class="split split--rail-first">
            {/*
              A GET form: submitting puts the filters in the query string, which
              keeps every result view addressable and needs no JavaScript.
            */}
            <form class="filters" method="get" action="/products">
              <div class="filters__group">
                <label class="field">
                  <span class="filters__legend">Search</span>
                  <input
                    class="input search"
                    type="search"
                    name="q"
                    value={query.q}
                    placeholder="cumin, 0904.11, reefer…"
                  />
                </label>
              </div>

              <fieldset class="bare-fieldset filters__group">
                <legend class="filters__legend">Division</legend>
                <ul class="check-list">
                  <li>
                    <label class="check">
                      <input type="radio" name="division" value="" checked={!query.division} />
                      <span>All divisions</span>
                    </label>
                  </li>
                  {DIVISIONS.map((division) => (
                    <li>
                      <label class="check">
                        <input
                          type="radio"
                          name="division"
                          value={division.slug}
                          checked={query.division === division.slug}
                        />
                        <span>{division.name}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </fieldset>

              <div class="filters__group">
                <label class="field">
                  <span class="filters__legend">Category</span>
                  <select class="select" name="category">
                    <option value="">Any category</option>
                    {categories.map((category) => (
                      <option value={category.slug} selected={query.category === category.slug}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div class="filters__group">
                <label class="field">
                  <span class="filters__legend">Incoterm</span>
                  <select class="select" name="incoterm">
                    <option value="">Any incoterm</option>
                    {incotermFacets().map((term) => (
                      <option value={term} selected={query.incoterm === term}>
                        {term}
                      </option>
                    ))}
                  </select>
                </label>

                <label class="field">
                  <span class="filters__legend">Certification</span>
                  <select class="select" name="certification">
                    <option value="">Any certification</option>
                    {certificationFacets().map((cert) => (
                      <option value={cert} selected={query.certification === cert}>
                        {cert}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div class="filters__actions">
                <button class="btn btn--primary btn--small" type="submit">
                  Apply
                </button>
                <a class="btn btn--ghost btn--small" href="/products">
                  Reset
                </a>
              </div>
            </form>

            <div>
              <div class="results-bar">
                <span>
                  {result.total} {result.total === 1 ? "line" : "lines"}
                </span>
                <span>
                  Page {result.page} of {result.pages}
                </span>
              </div>

              {active.length > 0 && (
                <div class="chip-row">
                  {active.map((filter) => (
                    <a class="chip" href={hrefWithout(url, filter.key)}>
                      {filter.label}
                      <span class="chip__x">✕</span>
                    </a>
                  ))}
                </div>
              )}

              {result.results.length === 0 ? (
                <div class="empty">
                  <p class="empty__title">Nothing matches that combination.</p>
                  <p class="prose">
                    Try removing a filter, or tell us what you are looking for — we source lines
                    outside the published catalogue regularly.
                  </p>
                  <p class="stack">
                    <a class="btn btn--ghost" href="/products">
                      Clear filters
                    </a>{" "}
                    <a class="btn btn--primary" href="/quote">
                      Ask the desk
                    </a>
                  </p>
                </div>
              ) : (
                <div class="grid grid--3 reveal-group">
                  {result.results.map((entry) => (
                    <ProductCard entry={entry} />
                  ))}
                </div>
              )}

              <Pager
                page={result.page}
                pages={result.pages}
                hrefFor={(n) => hrefWithPage(url, n)}
              />
            </div>
          </div>
        </div>
      </section>

      <CallToAction />
    </Layout>
  );
}

/** Empty strings are treated as absent, so `?division=` behaves like no filter. */
function param(url: URL, name: string): string | undefined {
  const value = url.searchParams.get(name)?.trim();
  return value ? value : undefined;
}

function describeFilters(query: CatalogQuery): { key: string; label: string }[] {
  const out: { key: string; label: string }[] = [];
  if (query.q) out.push({ key: "q", label: `“${query.q}”` });
  if (query.division) {
    const division = DIVISIONS.find((d) => d.slug === query.division);
    out.push({ key: "division", label: division?.name ?? query.division });
  }
  if (query.category) {
    const category = categoryFacets(query.division).find((c) => c.slug === query.category);
    out.push({ key: "category", label: category?.name ?? query.category });
  }
  if (query.incoterm) out.push({ key: "incoterm", label: query.incoterm });
  if (query.certification) out.push({ key: "certification", label: query.certification });
  return out;
}

/**
 * The same URL with one filter dropped and pagination reset.
 *
 * Resetting the page matters: removing a filter widens the result set, and
 * staying on page four of the old, narrower one lands the buyer somewhere
 * arbitrary.
 */
function hrefWithout(url: URL, key: string): string {
  const params = new URLSearchParams(url.search);
  params.delete(key);
  params.delete("page");
  const query = params.toString();
  return query ? `/products?${query}` : "/products";
}

function hrefWithPage(url: URL, page: number): string {
  const params = new URLSearchParams(url.search);
  if (page <= 1) params.delete("page");
  else params.set("page", String(page));
  const query = params.toString();
  return query ? `/products?${query}` : "/products";
}

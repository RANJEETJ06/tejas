import { seo, type PageProps } from "stoneware";
import { CATEGORY_COUNT, DIVISIONS, PRODUCT_COUNT, featuredProducts } from "../lib/catalog/index.ts";
import { MARKETS } from "../lib/markets.ts";
import { organizationJsonLd, openGraphDefaults, THEME_COLOR } from "../lib/seo.ts";
import { SITE, STATS, siteURL } from "../lib/site.ts";
import { Layout } from "../lib/ui/Layout.tsx";
import { CallToAction, Eyebrow, ProductCard } from "../lib/ui/pieces.tsx";

export function head() {
  return seo({
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    canonical: siteURL("/"),
    themeColor: THEME_COLOR,
    openGraph: { ...openGraphDefaults(), type: "website" },
    x: { card: "summary_large_image" },
    robots: { index: true, follow: true, maxImagePreview: "large" },
    jsonLd: organizationJsonLd(),
  });
}

export default function Home({ url }: PageProps) {
  const featured = featuredProducts(6);

  return (
    <Layout path={url.pathname}>
      <section class="hero">
        <div class="shell shell--wide hero__grid">
          <div class="reveal">
            <Eyebrow>Export house · Since {SITE.founded}</Eyebrow>
            <h1 class="hero__title">
              Seven divisions,
              <br />
              one <em>export desk</em>.
            </h1>
            <p class="hero__lede">
              We source, inspect, document and ship {PRODUCT_COUNT} product lines across{" "}
              {CATEGORY_COUNT} categories — food, spices, dairy, apparel, jewellery, housewares
              and electricals. Nothing here carries a price tag, because nothing here has one
              until we know your port, your volume and your incoterm.
            </p>
            <div class="hero__actions">
              <a class="btn btn--primary" href="/quote">
                Request a quote
              </a>
              <a class="btn btn--ghost" href="/divisions">
                Browse the divisions
              </a>
            </div>
          </div>

          <aside class="hero__panel reveal">
            <h2 class="hero__panel-title">Desk at a glance</h2>
            <dl class="specs">
              <div class="specs__row">
                <dt class="specs__key">Load port</dt>
                <dd class="specs__value datum">{SITE.port.name}</dd>
              </div>
              <div class="specs__row">
                <dt class="specs__key">Incoterms</dt>
                <dd class="specs__value datum">EXW · FOB · CFR · CIF · DAP · DDP</dd>
              </div>
              <div class="specs__row">
                <dt class="specs__key">Reply time</dt>
                <dd class="specs__value">Within {SITE.responseTime}</dd>
              </div>
              <div class="specs__row">
                <dt class="specs__key">Sampling</dt>
                <dd class="specs__value">Pre-shipment samples on every new line</dd>
              </div>
              <div class="specs__row">
                <dt class="specs__key">Payment</dt>
                <dd class="specs__value">LC at sight, TT, or DP against documents</dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      <section class="section section--flush">
        <div class="shell shell--wide">
          <div class="stat-strip reveal-group">
            {STATS.map((stat) => (
              <div class="stat">
                <span class="stat__value">{stat.value}</span>
                <span class="stat__label">{stat.label}</span>
                <span class="stat__note">{stat.note}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section class="section" id="divisions">
        <div class="shell shell--wide">
          <div class="section-head">
            <div>
              <Eyebrow>The divisions</Eyebrow>
              <h2>Seven desks that do not share a spreadsheet.</h2>
            </div>
            <p class="section-head__aside">
              Each division has its own sourcing base, its own compliance regime and its own
              buyer. A spice contract and a jewellery contract have almost nothing in common
              except the company answering the phone.
            </p>
          </div>

          <div class="ledger">
            {DIVISIONS.map((division) => (
              <article class="ledger__row" data-division={division.slug}>
                <span class="ledger__index">{division.index}</span>
                <div>
                  <h3 class="ledger__title">
                    <a href={`/divisions/${division.slug}`}>{division.name}</a>
                  </h3>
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

      <section class="section section--sunk">
        <div class="shell shell--wide">
          <div class="section-head">
            <div>
              <Eyebrow>Frequently quoted</Eyebrow>
              <h2>Lines buyers ask for first.</h2>
            </div>
            <p class="section-head__aside">
              Add anything to your quote list as you browse. It stays on your device until you
              send it — there is no account and no cart.
            </p>
          </div>

          <div class="grid grid--3 reveal-group">
            {featured.map((entry) => (
              <ProductCard entry={entry} />
            ))}
          </div>

          <p class="stack">
            <a class="link-arrow" href="/products">
              See the full catalogue
            </a>
          </p>
        </div>
      </section>

      <section class="section">
        <div class="shell shell--wide split">
          <div>
            <Eyebrow>How a quote happens</Eyebrow>
            <h2>Five steps, no pricing page.</h2>
            <ol class="steps">
              <li>
                <h3 class="steps__title">You send a specification</h3>
                <p class="steps__body">
                  Product lines, destination port, volume and the incoterm you work on. A rough
                  brief is fine — we will come back with the questions that matter.
                </p>
              </li>
              <li>
                <h3 class="steps__title">We confirm compliance</h3>
                <p class="steps__body">
                  Before quoting we check what your market requires: the conformity mark, the
                  residue limits, the labelling language, the registration in your name.
                </p>
              </li>
              <li>
                <h3 class="steps__title">You get a costed offer</h3>
                <p class="steps__body">
                  Landed cost against your incoterm, with the packing, lead time and payment
                  terms written out. Precious metal lines are quoted as making charge over the
                  rate fixed on the day you confirm.
                </p>
              </li>
              <li>
                <h3 class="steps__title">Samples, then a contract</h3>
                <p class="steps__body">
                  Nothing goes to bulk without an approved sample. For apparel that means a
                  size set; for food, a retained counter-sample from the same lot.
                </p>
              </li>
              <li>
                <h3 class="steps__title">We ship and document</h3>
                <p class="steps__body">
                  Inspection, stuffing photographs, and the full document set — invoice, packing
                  list, bill of lading, certificate of origin and whatever else your customs
                  authority asks for.
                </p>
              </li>
            </ol>
          </div>

          <aside class="stack--loose">
            <div class="note">
              <p class="note__title">Why no prices?</p>
              <p>
                A landed price depends on volume, port, packing, incoterm and — for metals and
                agricultural commodities — the rate on the day. A number published today would be
                wrong for most buyers and misleading for the rest.
              </p>
            </div>
            <div class="note">
              <p class="note__title">Minimum order</p>
              <p>
                Most lines start at one container. Air-freight and secure-courier lines start
                much lower, and trial orders are normal for a first programme.
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section class="section">
        <div class="shell shell--wide">
          <div class="section-head">
            <div>
              <Eyebrow>Where it goes</Eyebrow>
              <h2>Eight regions, each with its own paperwork.</h2>
            </div>
            <p class="section-head__aside">
              Transit times are port-to-port from {SITE.port.name}. The compliance column is the
              part that actually decides whether a container clears.
            </p>
          </div>

          <div class="grid grid--3">
            {MARKETS.map((market) => (
              <article class="card">
                <h3 class="card__title">
                  <a href={`/markets#${market.slug}`}>{market.name}</a>
                </h3>
                <p class="card__summary">{market.countries.slice(0, 4).join(" · ")}</p>
                <div class="card__foot">
                  <span class="datum">{market.transit}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CallToAction />
    </Layout>
  );
}

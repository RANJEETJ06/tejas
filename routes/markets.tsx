import { seo, type PageProps } from "stoneware";
import { getDivision } from "../lib/catalog/index.ts";
import { MARKETS } from "../lib/markets.ts";
import { breadcrumbJsonLd, openGraphDefaults, THEME_COLOR } from "../lib/seo.ts";
import { SITE, siteURL } from "../lib/site.ts";
import { Layout } from "../lib/ui/Layout.tsx";
import { Breadcrumbs, CallToAction, Eyebrow } from "../lib/ui/pieces.tsx";

export function head() {
  return seo({
    title: `Global markets — ${SITE.name}`,
    description:
      "Eight destination regions with transit times from Nhava Sheva and the conformity marks " +
      "each one requires: SASO, CE/UKCA, FDA/FSVP, SONCAP, ANVISA and more.",
    canonical: siteURL("/markets"),
    themeColor: THEME_COLOR,
    openGraph: { ...openGraphDefaults(), type: "website" },
    robots: { index: true, follow: true },
    jsonLd: breadcrumbJsonLd([
      { label: "Home", href: "/" },
      { label: "Markets", href: "/markets" },
    ]),
  });
}

export default function Markets({ url }: PageProps) {
  return (
    <Layout path={url.pathname}>
      <section class="section section--flush">
        <div class="shell shell--wide">
          <Breadcrumbs trail={[{ label: "Home", href: "/" }, { label: "Markets" }]} />

          <div class="section-head">
            <div>
              <Eyebrow>Eight regions</Eyebrow>
              <h1>Where our containers go.</h1>
              <p class="prose prose--lead stack">
                Transit times below are port-to-port from {SITE.port.name}. The compliance row is
                the one that decides whether a shipment clears — it is the first thing we check
                and the last thing most suppliers mention.
              </p>
            </div>
            <p class="section-head__aside">
              Buying into a market that is not listed? Ask anyway. The constraint is almost always
              documentation rather than distance.
            </p>
          </div>

          <div>
            {MARKETS.map((market) => (
              <article class="market" id={market.slug}>
                <div>
                  <h2 class="market__name">{market.name}</h2>
                  <p class="market__countries">{market.countries.join(" · ")}</p>
                </div>

                <div>
                  <p class="market__note">{market.note}</p>

                  <dl class="market__facts">
                    <div class="market__fact">
                      <dt>Sea transit</dt>
                      <dd class="datum">{market.transit}</dd>
                    </div>
                    <div class="market__fact">
                      <dt>Compliance</dt>
                      <dd>{market.compliance.join(" · ")}</dd>
                    </div>
                    <div class="market__fact">
                      <dt>Leading divisions</dt>
                      <dd>
                        {market.leadingDivisions.map((slug, index) => {
                          const division = getDivision(slug);
                          if (!division) return null;
                          return (
                            <>
                              {index > 0 && " · "}
                              <a href={`/divisions/${division.slug}`}>{division.short}</a>
                            </>
                          );
                        })}
                      </dd>
                    </div>
                  </dl>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CallToAction
        title="Quote to your port, not to a region."
        body="Give us the discharge port and we will price the freight leg properly instead of averaging it across a continent."
      />
    </Layout>
  );
}

import { seo, type PageProps } from "stoneware";
import { CATEGORY_COUNT, DIVISIONS, PRODUCT_COUNT } from "../lib/catalog/index.ts";
import { breadcrumbJsonLd, openGraphDefaults, THEME_COLOR } from "../lib/seo.ts";
import { SITE, STATS, siteURL } from "../lib/site.ts";
import { Layout } from "../lib/ui/Layout.tsx";
import { Breadcrumbs, CallToAction, Eyebrow } from "../lib/ui/pieces.tsx";

export function head() {
  return seo({
    title: `About — ${SITE.name}`,
    description: `${SITE.legalName} has been exporting from ${SITE.port.name} since ${SITE.founded}. Seven divisions, ${PRODUCT_COUNT} lines, quote-only.`,
    canonical: siteURL("/about"),
    themeColor: THEME_COLOR,
    openGraph: { ...openGraphDefaults(), type: "website" },
    robots: { index: true, follow: true },
    jsonLd: breadcrumbJsonLd([
      { label: "Home", href: "/" },
      { label: "About", href: "/about" },
    ]),
  });
}

const HISTORY = [
  {
    year: "2006",
    title: "One desk, one commodity",
    body:
      "Started as a single-line exporter of Nashik grapes to Dubai, working out of a rented " +
      "office beside the APMC market. Two containers a week in the first season.",
  },
  {
    year: "2009",
    title: "Spices and the first pack-house",
    body:
      "Added whole spice on the back of the same Gulf buyers, then took a stake in a cleaning " +
      "and grading line in Unjha so the specification stopped being someone else's problem.",
  },
  {
    year: "2013",
    title: "Dairy, and learning about paperwork",
    body:
      "Our first dairy container sat at Jebel Ali for eleven days over a health certificate " +
      "issued by the wrong authority. Everything we now do about documentation dates from that.",
  },
  {
    year: "2016",
    title: "Non-food divisions",
    body:
      "Housewares and apparel, on the argument that a buyer who already trusts you with food " +
      "will consolidate other categories through the same relationship. It worked.",
  },
  {
    year: "2019",
    title: "Jewellery, and a bonded facility",
    body:
      "Precious metals needed a different operation entirely: bonded storage, assay, insured " +
      "courier and a rate-fixing process. It became the seventh division.",
  },
  {
    year: "2022",
    title: "Own packing lines",
    body:
      "A BRCGS-certified spice and retort facility in Navi Mumbai, which is what made private " +
      "label viable at 5,000 units instead of 50,000.",
  },
  {
    year: "Today",
    title: `${DIVISIONS.length} divisions, ${CATEGORY_COUNT} categories`,
    body:
      `${PRODUCT_COUNT} published lines and many more sourced to order, shipping to 54 markets. ` +
      "Still quote-only, still answered by a person.",
  },
] as const;

export default function About({ url }: PageProps) {
  return (
    <Layout path={url.pathname}>
      <section class="section section--flush">
        <div class="shell shell--wide">
          <Breadcrumbs trail={[{ label: "Home", href: "/" }, { label: "About" }]} />

          <div class="section-head">
            <div>
              <Eyebrow>Since {SITE.founded}</Eyebrow>
              <h1>A trading house, not a marketplace.</h1>
              <p class="prose prose--lead stack">
                {SITE.legalName} buys on its own account, inspects with its own people and ships
                under its own bill of lading. When something goes wrong there is one company to
                talk to, and it is the one that sold you the goods.
              </p>
            </div>
            <p class="section-head__aside">
              We are not a directory, an aggregator or a lead-generation site. If you send an
              enquiry, it reaches a buyer — not a broker who then goes looking for a supplier.
            </p>
          </div>

          <div class="stat-strip stack--loose">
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

      <section class="section">
        <div class="shell shell--wide split">
          <div>
            <Eyebrow>How we got here</Eyebrow>
            <h2>Nineteen years, one commodity at a time.</h2>
            <ul class="timeline stack--loose">
              {HISTORY.map((entry) => (
                <li data-year={entry.year}>
                  <h3 class="timeline__title">{entry.title}</h3>
                  <p class="timeline__body">{entry.body}</p>
                </li>
              ))}
            </ul>
          </div>

          <aside class="stack--loose">
            <div class="note">
              <p class="note__title">Why quote-only</p>
              <p>
                A landed price is a function of volume, port, packing, incoterm and — for metals
                and crops — the rate on the day. Publishing a number would be wrong for most
                buyers and misleading for the rest, so we publish specifications instead.
              </p>
            </div>
            <div class="note">
              <p class="note__title">Who you deal with</p>
              <p>
                Every division has a named buyer, and that person answers your enquiry, quotes it
                and follows the shipment. There is no account-management layer in between.
              </p>
            </div>
            <div class="note">
              <p class="note__title">Where we are</p>
              <p>
                {SITE.address.line1}, {SITE.address.line2}, {SITE.address.city}{" "}
                {SITE.address.postalCode}. Twenty minutes from {SITE.port.name}, which is not a
                coincidence.
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section class="section section--sunk">
        <div class="shell shell--wide">
          <Eyebrow>How we work</Eyebrow>
          <h2>Four commitments, written down so you can hold us to them.</h2>

          <div class="grid grid--2 stack--loose">
            <div class="note">
              <p class="note__title">Specification before price</p>
              <p>
                We agree what the goods are before we agree what they cost. A cheaper quote
                against a looser specification is not a better quote.
              </p>
            </div>
            <div class="note">
              <p class="note__title">Sample before bulk</p>
              <p>
                Every new programme starts with an approved sample from the producing lot. That
                sample is the contract's reference point, not the brochure.
              </p>
            </div>
            <div class="note">
              <p class="note__title">Documentation with the goods</p>
              <p>
                The full document set is assembled as one pack and couriered the day the vessel
                sails. Chasing paperwork after arrival is a failure, not a process.
              </p>
            </div>
            <div class="note">
              <p class="note__title">Bad news early</p>
              <p>
                A delayed harvest, a failed test, a rolled booking — you hear about it when we do.
                Late notice costs you more than the problem itself usually does.
              </p>
            </div>
          </div>
        </div>
      </section>

      <CallToAction />
    </Layout>
  );
}

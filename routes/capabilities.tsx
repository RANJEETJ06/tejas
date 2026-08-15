import { seo, type PageProps } from "stoneware";
import { breadcrumbJsonLd, openGraphDefaults, THEME_COLOR } from "../lib/seo.ts";
import { SITE, siteURL } from "../lib/site.ts";
import { Layout } from "../lib/ui/Layout.tsx";
import { Breadcrumbs, CallToAction, Eyebrow } from "../lib/ui/pieces.tsx";

export function head() {
  return seo({
    title: `Capabilities — ${SITE.name}`,
    description:
      "Quality control, documentation, packing, logistics and payment terms — what an " +
      "export house actually does between your purchase order and your warehouse.",
    canonical: siteURL("/capabilities"),
    themeColor: THEME_COLOR,
    openGraph: { ...openGraphDefaults(), type: "website" },
    robots: { index: true, follow: true },
    jsonLd: breadcrumbJsonLd([
      { label: "Home", href: "/" },
      { label: "Capabilities", href: "/capabilities" },
    ]),
  });
}

const DOCUMENTS = [
  ["Commercial invoice", "Issued against the proforma you approved, line for line."],
  ["Packing list", "Carton counts, net and gross weights, and the marks on each pallet."],
  ["Bill of lading", "Telex release or original set, whichever your bank requires."],
  ["Certificate of origin", "Chamber-attested, or a preferential form where a trade agreement applies."],
  ["Phytosanitary certificate", "For plant material — issued to the treatment schedule your permit names."],
  ["Health certificate", "For dairy and processed food, from an authority your market recognises."],
  ["Certificate of analysis", "Per lot: the values we contracted on, measured on what shipped."],
  ["Fumigation certificate", "For timber, basketry and natural fibre, to ISPM-15 where required."],
  ["Insurance certificate", "On CIF and DDP terms, at 110% of invoice value."],
] as const;

export default function Capabilities({ url }: PageProps) {
  return (
    <Layout path={url.pathname}>
      <section class="section section--flush">
        <div class="shell shell--wide">
          <Breadcrumbs trail={[{ label: "Home", href: "/" }, { label: "Capabilities" }]} />

          <div class="section-head">
            <div>
              <Eyebrow>What we actually do</Eyebrow>
              <h1>The work between your order and your warehouse.</h1>
              <p class="prose prose--lead stack">
                Sourcing is the easy part. What decides whether a shipment lands on time is
                inspection, documentation and packing — the three places most export problems
                start.
              </p>
            </div>
            <p class="section-head__aside">
              None of this is optional or chargeable as an extra. It is what the margin on a
              trading contract pays for.
            </p>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="shell shell--wide split">
          <div>
            <Eyebrow>Quality control</Eyebrow>
            <h2>Four checkpoints, none of them at the port.</h2>
            <ol class="steps">
              <li>
                <h3 class="steps__title">At source</h3>
                <p class="steps__body">
                  Our own buyer is at the mandi, the mill or the factory floor. For food lines
                  that means a residue and moisture check before anything is bought, not after.
                </p>
              </li>
              <li>
                <h3 class="steps__title">In-process</h3>
                <p class="steps__body">
                  During production or packing, against the approved sample. This is where a
                  drifting colour value or a slipping stitch density gets caught, while it is
                  still cheap to fix.
                </p>
              </li>
              <li>
                <h3 class="steps__title">Pre-shipment</h3>
                <p class="steps__body">
                  AQL-based inspection on the finished lot, with a photographic report. You are
                  welcome to send your own inspector, or nominate SGS, Bureau Veritas or Intertek
                  at cost.
                </p>
              </li>
              <li>
                <h3 class="steps__title">At stuffing</h3>
                <p class="steps__body">
                  Container condition, loading pattern and seal number photographed. For reefers,
                  the set-point and the logger serial are recorded before the doors close.
                </p>
              </li>
            </ol>
          </div>

          <aside class="stack--loose">
            <div class="note">
              <p class="note__title">Retained samples</p>
              <p>
                We keep a counter-sample from every food lot for the length of its shelf life. If
                a claim is raised, there is something to test against besides the buyer's word
                and ours.
              </p>
            </div>
            <div class="note">
              <p class="note__title">Third-party inspection</p>
              <p>
                Always allowed, on every line, at your cost. A supplier who resists this is
                telling you something.
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section class="section section--sunk">
        <div class="shell shell--wide">
          <Eyebrow>Documentation</Eyebrow>
          <h2>The set that travels with the goods.</h2>
          <p class="prose stack">
            Which of these you need depends on the commodity and the destination. We assemble the
            full set as one pack and courier the originals the day the vessel sails.
          </p>

          <dl class="specs stack--loose">
            {DOCUMENTS.map(([name, detail]) => (
              <div class="specs__row">
                <dt class="specs__key">{name}</dt>
                <dd class="specs__value">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section class="section">
        <div class="shell shell--wide split">
          <div>
            <Eyebrow>Logistics &amp; packing</Eyebrow>
            <h2>Packed for the leg it actually travels.</h2>
            <ul class="ticks">
              <li>
                Reefer programmes with a temperature logger the consignee keeps, and a set-point
                agreed in writing before booking.
              </li>
              <li>
                Stack and vibration testing before the first full container on any long-transit
                route — LATAM and Oceania especially.
              </li>
              <li>
                Consolidation across divisions into one container, so a smaller buyer can take
                spices, housewares and textiles on a single bill of lading.
              </li>
              <li>
                Retail-ready packing: barcodes, multilingual inserts, shelf-ready cartons and
                your own artwork where the programme calls for it.
              </li>
              <li>
                Air freight and insured secure courier for jewellery, samples and anything where
                sea transit costs more in time than it saves in money.
              </li>
            </ul>
          </div>

          <aside class="stack--loose">
            <div class="note">
              <p class="note__title">Payment terms</p>
              <p>
                Irrevocable LC at sight is standard for a first order. Established buyers move to
                TT against documents, or 30–60 day credit backed by trade insurance.
              </p>
            </div>
            <div class="note">
              <p class="note__title">Incoterms 2020</p>
              <p>
                We quote EXW through DDP. On DDP we carry the import duty and clearance risk in
                your market, which is worth asking about if you are testing a first shipment.
              </p>
            </div>
            <div class="note note--warn">
              <p class="note__title">What we will not do</p>
              <p>
                Under-declare a value, mis-describe a commodity, or ship without the certification
                a market requires. It is not a service; it is a liability with a delay built in.
              </p>
            </div>
          </aside>
        </div>
      </section>

      <CallToAction
        title="Send us the hard part of your specification."
        body={`If it is a compliance question rather than a price question, ask it anyway — that is most of what the desk does. ${SITE.email}`}
      />
    </Layout>
  );
}

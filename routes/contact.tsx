import { seo, type PageProps } from "stoneware";
import { DIVISIONS } from "../lib/catalog/index.ts";
import { breadcrumbJsonLd, openGraphDefaults, THEME_COLOR } from "../lib/seo.ts";
import { SITE, siteURL } from "../lib/site.ts";
import { Layout } from "../lib/ui/Layout.tsx";
import { Breadcrumbs, Eyebrow } from "../lib/ui/pieces.tsx";

export function head() {
  return seo({
    title: `Contact — ${SITE.name}`,
    description: `Trade desk in ${SITE.address.city}, ${SITE.address.country}. Phone ${SITE.phone}, email ${SITE.email}. Enquiries answered within ${SITE.responseTime}.`,
    canonical: siteURL("/contact"),
    themeColor: THEME_COLOR,
    openGraph: { ...openGraphDefaults(), type: "website" },
    robots: { index: true, follow: true },
    jsonLd: breadcrumbJsonLd([
      { label: "Home", href: "/" },
      { label: "Contact", href: "/contact" },
    ]),
  });
}

export default function Contact({ url }: PageProps) {
  return (
    <Layout path={url.pathname}>
      <section class="section section--flush">
        <div class="shell shell--wide">
          <Breadcrumbs trail={[{ label: "Home", href: "/" }, { label: "Contact" }]} />

          <div class="section-head">
            <div>
              <Eyebrow>Trade desk</Eyebrow>
              <h1>Talk to a buyer, not a form.</h1>
              <p class="prose prose--lead stack">
                The fastest route to a number is the quote request — it collects what we need to
                price properly. For anything else, the details below reach the same desk.
              </p>
            </div>
            <p class="section-head__aside">
              Office hours 09:30–19:00 IST, Monday to Saturday. Email is read outside those hours;
              the phone is not.
            </p>
          </div>

          <div class="grid grid--3 stack--loose">
            <div class="contact-card">
              <p class="contact-card__label">Email</p>
              <p class="contact-card__value">
                <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              </p>
              <p class="field__hint">Best for specifications, drawings and artwork files.</p>
            </div>

            <div class="contact-card">
              <p class="contact-card__label">Phone</p>
              <p class="contact-card__value">
                <a href={SITE.phoneHref}>{SITE.phone}</a>
              </p>
              <p class="field__hint">
                Ask for the division by name — {DIVISIONS.map((d) => d.short).join(", ")}.
              </p>
            </div>

            <div class="contact-card">
              <p class="contact-card__label">Office</p>
              <p class="contact-card__value">
                {SITE.address.line1}
                <br />
                {SITE.address.line2}
                <br />
                {SITE.address.city} {SITE.address.postalCode}
                <br />
                {SITE.address.country}
              </p>
              <p class="field__hint">
                {SITE.port.lat} {SITE.port.lon} · {SITE.port.code}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="shell shell--wide split">
          <div>
            <Eyebrow>Before you write</Eyebrow>
            <h2>Four things that get you a faster answer.</h2>
            <ul class="ticks">
              <li>
                <strong>Destination port or city.</strong> It decides the freight leg and the
                compliance pack, and without it we can only quote EXW.
              </li>
              <li>
                <strong>Volume, however rough.</strong> A container, a pallet, a trial order —
                any of these is more useful than none.
              </li>
              <li>
                <strong>Your incoterm.</strong> If you do not have a preference, say so and we
                will quote FOB and CIF side by side.
              </li>
              <li>
                <strong>Target specification.</strong> A grade, a certification, a competitor's
                spec sheet. Anything that tells us what "good" means to you.
              </li>
            </ul>
          </div>

          <aside class="stack--loose">
            <div class="note">
              <p class="note__title">Existing shipment?</p>
              <p>
                Quote your invoice or booking number and it will route straight to the person
                handling it rather than through the enquiry desk.
              </p>
            </div>
            <div class="note">
              <p class="note__title">Suppliers and producers</p>
              <p>
                We add sources continuously, especially in agro and housewares. Send a
                specification, a capacity figure and your certification status.
              </p>
            </div>
            <div class="note note--warn">
              <p class="note__title">We do not buy leads</p>
              <p>
                Nothing you send here is sold, shared or added to a list. It is used to answer
                your enquiry and then archived.
              </p>
            </div>

            <p>
              <a class="btn btn--primary btn--full" href="/quote">
                Request a quote
              </a>
            </p>
          </aside>
        </div>
      </section>
    </Layout>
  );
}

import { Form, seo, type PageProps } from "stoneware";
import { INCOTERM_ORDER } from "../../lib/catalog/index.ts";
import { openGraphDefaults, THEME_COLOR } from "../../lib/seo.ts";
import { SITE, siteURL } from "../../lib/site.ts";
import { Layout } from "../../lib/ui/Layout.tsx";
import { Breadcrumbs, Eyebrow } from "../../lib/ui/pieces.tsx";
import QuoteBuilder from "../../islands/QuoteBuilder.tsx";

export function head() {
  return seo({
    title: `Request a quote — ${SITE.name}`,
    description:
      "Send your product lines, destination port, volume and incoterm. A named person on the " +
      `trade desk replies with a costed offer, normally within ${SITE.responseTime}.`,
    canonical: siteURL("/quote"),
    themeColor: THEME_COLOR,
    openGraph: { ...openGraphDefaults(), type: "website" },
    robots: { index: true, follow: true },
  });
}

/** Field labels, used to turn `?fix=company,email` into something readable. */
const FIELD_LABELS: Record<string, string> = {
  company: "Company",
  contact: "Contact name",
  email: "Email",
  country: "Destination country",
  message: "Products or message",
  form: "Request",
};

export default function QuotePage({ url }: PageProps) {
  /*
   * A rejected submission comes back here as `?fix=company,email` — field names
   * only. The values themselves are deliberately not echoed through the URL:
   * a query string lands in browser history and server access logs, and an
   * email address and phone number do not belong in either. The browser still
   * has what was typed, so Back restores it, and the line items come back on
   * their own because they live in local storage rather than in the request.
   */
  const fix = (url.searchParams.get("fix") ?? "")
    .split(",")
    .map((field) => field.trim())
    .filter((field) => field in FIELD_LABELS);

  const invalid = (field: string) => (fix.includes(field) ? "true" : undefined);

  return (
    <Layout path={url.pathname}>
      <section class="section section--flush">
        <div class="shell shell--narrow">
          <Breadcrumbs trail={[{ label: "Home", href: "/" }, { label: "Request a quote" }]} />

          <Eyebrow>No pricing page, by design</Eyebrow>
          <h1>Request a quote</h1>
          <p class="prose prose--lead stack">
            Tell us what you are buying, where it is going and how much of it you need. We reply
            with a landed cost against your incoterm — normally within {SITE.responseTime}, from a
            named person rather than an autoresponder.
          </p>

          {fix.length > 0 && (
            <div class="alert stack--loose" role="alert">
              <p class="alert__title">We could not accept that request</p>
              <p>
                Please check the following and send it again:{" "}
                <strong>{fix.map((field) => FIELD_LABELS[field]).join(", ")}</strong>.
              </p>
              <p>
                Your browser still has what you typed — press Back to recover it. Your product
                lines are safe; they are stored on this device, not in the submission.
              </p>
            </div>
          )}

          {/*
            The builder lives inside the form, not beside it. Its hidden `lines`
            field and its per-row `qty:<SKU>` inputs are ordinary form controls,
            and a control outside the form it belongs to is simply not submitted.
          */}
          <Form action="/quote/submit" method="POST" class="stack--loose">
            <QuoteBuilder client:load />

            <h2 class="stack--loose">Who is asking</h2>

            <div class="field-row field-row--2">
              <label class="field">
                <span class="field__label">
                  Company <span class="field__required">*</span>
                </span>
                <input
                  class="input"
                  type="text"
                  name="company"
                  required
                  maxlength="120"
                  autocomplete="organization"
                  aria-invalid={invalid("company")}
                />
              </label>

              <label class="field">
                <span class="field__label">
                  Contact name <span class="field__required">*</span>
                </span>
                <input
                  class="input"
                  type="text"
                  name="contact"
                  required
                  maxlength="120"
                  autocomplete="name"
                  aria-invalid={invalid("contact")}
                />
              </label>
            </div>

            <div class="field-row field-row--2">
              <label class="field">
                <span class="field__label">
                  Business email <span class="field__required">*</span>
                </span>
                <input
                  class="input"
                  type="email"
                  name="email"
                  required
                  maxlength="200"
                  autocomplete="email"
                  aria-invalid={invalid("email")}
                />
              </label>

              <label class="field">
                <span class="field__label">Phone or WhatsApp</span>
                <input
                  class="input"
                  type="tel"
                  name="phone"
                  maxlength="40"
                  autocomplete="tel"
                />
                <span class="field__hint">Include the country code.</span>
              </label>
            </div>

            <h2 class="stack--loose">Where it is going</h2>

            <div class="field-row field-row--2">
              <label class="field">
                <span class="field__label">
                  Destination country <span class="field__required">*</span>
                </span>
                <input
                  class="input"
                  type="text"
                  name="country"
                  required
                  maxlength="80"
                  autocomplete="country-name"
                  aria-invalid={invalid("country")}
                />
                <span class="field__hint">This decides the compliance pack we quote against.</span>
              </label>

              <label class="field">
                <span class="field__label">Destination port or city</span>
                <input class="input" type="text" name="destinationPort" maxlength="120" />
              </label>
            </div>

            <div class="field-row field-row--2">
              <label class="field">
                <span class="field__label">Incoterm</span>
                <select class="select" name="incoterm">
                  <option value="">Advise us</option>
                  {INCOTERM_ORDER.map((term) => (
                    <option value={term}>{term}</option>
                  ))}
                </select>
              </label>

              <label class="field">
                <span class="field__label">Your reference</span>
                <input class="input" type="text" name="reference" maxlength="60" />
                <span class="field__hint">Echoed back on our acknowledgement.</span>
              </label>
            </div>

            <label class="field">
              <span class="field__label">Products, volumes and anything else</span>
              <textarea
                class="textarea"
                name="message"
                maxlength="4000"
                aria-invalid={invalid("message")}
                placeholder="e.g. 2 x 40 ft reefer Thompson Seedless, monthly through the season. Also interested in pomegranate for the same programme."
              />
              <span class="field__hint">
                Required if you have not added any product lines above.
              </span>
            </label>

            <p class="prose">
              <button class="btn btn--primary" type="submit">
                Send request
              </button>
            </p>

            <p class="field__hint">
              We use these details to answer your enquiry and nothing else. No newsletter, no
              list, no third party. Prefer email? Write to{" "}
              <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.
            </p>
          </Form>
        </div>
      </section>
    </Layout>
  );
}

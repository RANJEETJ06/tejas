import { seo, type PageProps } from "stoneware";
import { THEME_COLOR } from "../../lib/seo.ts";
import { SITE, siteURL } from "../../lib/site.ts";
import { Layout } from "../../lib/ui/Layout.tsx";
import { Eyebrow } from "../../lib/ui/pieces.tsx";
import ClearQuote from "../../islands/ClearQuote.tsx";

export function head() {
  return seo({
    title: `Request received — ${SITE.name}`,
    canonical: siteURL("/quote/sent"),
    themeColor: THEME_COLOR,
    // An acknowledgement is a dead end for a crawler and duplicate content for
    // every buyer who reaches it. Links still get followed.
    robots: { index: false, follow: true },
  });
}

export default function QuoteSent({ url }: PageProps) {
  // A generated code, not an identifier that reveals anything — safe in a URL.
  const reference = (url.searchParams.get("ref") ?? "").slice(0, 24);

  return (
    <Layout path="/quote">
      <section class="section section--flush">
        <div class="shell shell--narrow">
          <Eyebrow>Received</Eyebrow>
          <h1>Your request is with the desk.</h1>

          {reference && (
            <p class="prose prose--lead stack">
              Reference <span class="datum">{reference}</span> — quote it if you call before we
              reply.
            </p>
          )}

          <div class="note stack--loose">
            <p class="note__title">What happens next</p>
            <p>
              A person on the relevant division desk reads it, checks what your destination
              market requires, and replies with a costed offer — normally within{" "}
              {SITE.responseTime}. If anything in the specification is ambiguous they will ask
              before quoting rather than guess.
            </p>
          </div>

          <ul class="ticks stack--loose">
            <li>
              Nothing is committed. A quote is an offer, not an order, and it costs you nothing
              to compare it.
            </li>
            <li>
              Samples come before bulk on every new programme. Ask for them in your reply if you
              want them dispatched straight away.
            </li>
            <li>
              Heard nothing after two working days? Call{" "}
              <a href={SITE.phoneHref}>{SITE.phone}</a> — occasionally a reply lands in a spam
              folder.
            </li>
          </ul>

          <p class="stack--loose">
            <a class="btn btn--ghost" href="/products">
              Back to the catalogue
            </a>{" "}
            <a class="btn btn--ghost" href="/">
              Home
            </a>
          </p>

          <div class="stack--loose">
            <ClearQuote client:load />
          </div>
        </div>
      </section>
    </Layout>
  );
}

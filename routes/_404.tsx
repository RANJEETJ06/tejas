import { seo, type ErrorPageProps } from "stoneware";
import { DIVISIONS } from "../lib/catalog/index.ts";
import { THEME_COLOR } from "../lib/seo.ts";
import { SITE } from "../lib/site.ts";
import { Layout } from "../lib/ui/Layout.tsx";
import { Eyebrow } from "../lib/ui/pieces.tsx";

export function head() {
  return seo({
    title: `Page not found — ${SITE.name}`,
    themeColor: THEME_COLOR,
    robots: { index: false, follow: true },
  });
}

export default function NotFound({ url }: ErrorPageProps) {
  return (
    <Layout path={url.pathname}>
      <div class="shell shell--narrow error-page">
        <p class="error-page__code">404 · No such consignment</p>
        <h1 class="error-page__title">Nothing at that address.</h1>
        <p class="error-page__body">
          The page for <span class="datum">{url.pathname}</span> does not exist. A product code
          may have changed, or the link may have been truncated in an email.
        </p>

        <div class="error-page__actions">
          <a class="btn btn--primary" href="/products">
            Search the catalogue
          </a>
          <a class="btn btn--ghost" href="/quote">
            Ask the desk
          </a>
        </div>
      </div>

      <section class="section">
        <div class="shell shell--wide">
          <Eyebrow>Try a division</Eyebrow>
          <ul class="ticks">
            {DIVISIONS.map((division) => (
              <li>
                <a href={`/divisions/${division.slug}`}>{division.name}</a> — {division.strapline}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </Layout>
  );
}

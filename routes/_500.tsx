import { seo, type ErrorPageProps } from "stoneware";
import { THEME_COLOR } from "../lib/seo.ts";
import { SITE } from "../lib/site.ts";
import { Layout } from "../lib/ui/Layout.tsx";

export function head() {
  return seo({
    title: `Something went wrong — ${SITE.name}`,
    themeColor: THEME_COLOR,
    robots: { index: false, follow: false },
  });
}

/**
 * `error` is populated in development only — the framework leaves it undefined
 * in production rather than trusting this page not to print a stack trace with
 * a file path or a connection string in it.
 */
export default function ServerError({ url, error }: ErrorPageProps) {
  return (
    <Layout path={url.pathname}>
      <div class="shell shell--narrow error-page">
        <p class="error-page__code">500 · Something broke on our side</p>
        <h1 class="error-page__title">That did not work.</h1>
        <p class="error-page__body">
          The fault is ours, not yours. If you were partway through a quote request, your product
          lines are still saved on this device — nothing has been lost.
        </p>

        <div class="error-page__actions">
          <a class="btn btn--primary" href="/">
            Back to the home page
          </a>
          <a class="btn btn--ghost" href={`mailto:${SITE.email}`}>
            Tell us what you were doing
          </a>
        </div>

        {error !== undefined && (
          <div class="note note--warn stack--loose">
            <p class="note__title">Development detail</p>
            <p class="datum">{String(error)}</p>
          </div>
        )}
      </div>
    </Layout>
  );
}

import type { ActionContext } from "stoneware";
import { siteURL } from "../lib/site.ts";

/**
 * Crawl rules.
 *
 * The filtered catalogue is disallowed rather than merely noindexed: every
 * combination of division, category, incoterm and certification is a distinct
 * URL over the same 126 products, and letting a crawler enumerate them spends
 * the budget that should go on the product pages themselves. The unfiltered
 * /products page links to all of them, so nothing becomes unreachable.
 */
export function GET(_context: ActionContext): Response {
  const body = `User-agent: *
Allow: /
Disallow: /products?
Disallow: /quote/sent

Sitemap: ${siteURL("/sitemap.xml")}
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, no-cache" },
  });
}

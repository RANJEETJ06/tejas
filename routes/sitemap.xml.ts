/**
 * The sitemap, generated from the catalogue rather than maintained by hand.
 *
 * A hand-written list of 180-odd URLs is a list that goes stale the first time
 * someone adds a product. Every entry here comes from the same data the pages
 * render, so the two cannot disagree.
 *
 * Filtered catalogue views are deliberately absent: they are slices of pages
 * already listed, and submitting them would spend the crawl budget on
 * near-duplicates. `/quote/sent` is absent for the same reason it is noindex.
 */

import type { ActionContext } from "stoneware";
import { DIVISIONS, allProducts } from "../lib/catalog/index.ts";
import { siteURL } from "../lib/site.ts";

interface Entry {
  path: string;
  /** Relative to the others, not an absolute claim about update frequency. */
  priority: string;
}

function entries(): Entry[] {
  const out: Entry[] = [
    { path: "/", priority: "1.0" },
    { path: "/divisions", priority: "0.9" },
    { path: "/products", priority: "0.9" },
    { path: "/markets", priority: "0.7" },
    { path: "/capabilities", priority: "0.7" },
    { path: "/about", priority: "0.6" },
    { path: "/contact", priority: "0.6" },
    { path: "/quote", priority: "0.8" },
  ];

  for (const division of DIVISIONS) {
    out.push({ path: `/divisions/${division.slug}`, priority: "0.8" });
    for (const category of division.categories) {
      out.push({ path: `/divisions/${division.slug}/${category.slug}`, priority: "0.7" });
    }
  }

  for (const { product } of allProducts()) {
    out.push({ path: `/products/${product.sku}`, priority: "0.6" });
  }

  return out;
}

export function GET(_context: ActionContext): Response {
  const urls = entries().map(
    (entry) =>
      `  <url><loc>${escapeXML(siteURL(entry.path))}</loc>` +
      `<priority>${entry.priority}</priority></url>`,
  );

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

/** XML, not HTML: apostrophes are legal in a URL and must be escaped here. */
function escapeXML(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

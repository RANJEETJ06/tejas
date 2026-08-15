import type { Child } from "stoneware";
import type { CatalogEntry } from "../catalog/index.ts";
import { MODE_LABEL } from "../catalog/types.ts";
import AddToQuote from "../../islands/AddToQuote.tsx";

/** The mono micro-label that sits above almost every heading on the site. */
export function Eyebrow({ index, children }: { index?: string; children?: Child }) {
  return (
    <p class="eyebrow">
      {index !== undefined && <span class="eyebrow__index">{index}</span>}
      <span>{children}</span>
    </p>
  );
}

export interface Crumb {
  label: string;
  /** Omitted on the last crumb, which is the current page. */
  href?: string;
}

export function Breadcrumbs({ trail }: { trail: readonly Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol class="crumbs">
        {trail.map((crumb) =>
          crumb.href ? (
            <li>
              <a href={crumb.href}>{crumb.label}</a>
            </li>
          ) : (
            <li aria-current="page">{crumb.label}</li>
          ),
        )}
      </ol>
    </nav>
  );
}

/**
 * A product card.
 *
 * The whole card is clickable through a stretched pseudo-element on the title
 * link, and the add-to-quote island sits above it on its own stacking context —
 * so clicking the button adds a line rather than navigating.
 */
export function ProductCard({ entry }: { entry: CatalogEntry }) {
  const { product, division, category } = entry;

  return (
    <article class="card" data-division={division.slug}>
      <div class="card__head">
        <h3 class="card__title">
          <a href={`/products/${product.sku}`}>{product.name}</a>
        </h3>
      </div>

      <p class="eyebrow eyebrow--plain">
        <span class="datum">{product.sku}</span>
        <span>· {category.name}</span>
      </p>

      <p class="card__summary">{product.summary}</p>

      <div class="badge-row">
        <span class="badge badge--accent">{division.short}</span>
        <span class="badge">MOQ {product.moq}</span>
      </div>

      <div class="card__foot">
        <span>{MODE_LABEL[product.mode]}</span>
        <span class="card__action">
          <AddToQuote
            client:visible
            sku={product.sku}
            name={product.name}
            division={division.name}
          />
        </span>
      </div>
    </article>
  );
}

/** The specification table shown on product pages and category listings. */
export function SpecTable({ entry }: { entry: CatalogEntry }) {
  const { product } = entry;

  const rows: { key: string; value: Child }[] = [
    { key: "Grade / variety", value: product.grade },
    { key: "Origin", value: product.origin },
    { key: "Packing", value: product.packing },
    { key: "MOQ", value: product.moq },
    { key: "Lead time", value: product.leadTime },
    { key: "HS code", value: <span class="datum">{product.hsCode}</span> },
    { key: "Incoterms", value: <span class="datum">{product.incoterms.join(" · ")}</span> },
    { key: "Shipping mode", value: MODE_LABEL[product.mode] },
  ];

  if (product.shelfLife) rows.push({ key: "Shelf life", value: product.shelfLife });

  rows.push({
    key: "Certification",
    value: (
      <span class="badge-row">
        {product.certifications.map((cert) => (
          <span class="badge">{cert}</span>
        ))}
      </span>
    ),
  });

  return (
    <dl class="specs">
      {rows.map((row) => (
        <div class="specs__row">
          <dt class="specs__key">{row.key}</dt>
          <dd class="specs__value">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Pagination as plain links.
 *
 * Each page is a real URL with the filters preserved, so a buyer can bookmark
 * page three of a filtered catalogue and send it to a colleague.
 */
export function Pager({
  page,
  pages,
  hrefFor,
}: {
  page: number;
  pages: number;
  hrefFor: (page: number) => string;
}) {
  if (pages <= 1) return null;

  const numbers = pageWindow(page, pages);

  return (
    <nav class="pager" aria-label="Pagination">
      {page > 1 && (
        <a class="pager__link" href={hrefFor(page - 1)} rel="prev">
          ← Prev
        </a>
      )}
      {numbers.map((n) =>
        n === null ? (
          <span class="pager__gap">…</span>
        ) : (
          <a
            class="pager__link"
            href={hrefFor(n)}
            aria-current={n === page ? "page" : undefined}
          >
            {n}
          </a>
        ),
      )}
      {page < pages && (
        <a class="pager__link" href={hrefFor(page + 1)} rel="next">
          Next →
        </a>
      )}
    </nav>
  );
}

/** First, last, and the pages around the current one. `null` renders an ellipsis. */
function pageWindow(page: number, pages: number): (number | null)[] {
  const wanted = new Set<number>([1, pages, page - 1, page, page + 1]);
  const shown = [...wanted].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);

  const out: (number | null)[] = [];
  let previous = 0;
  for (const n of shown) {
    if (previous && n - previous > 1) out.push(null);
    out.push(n);
    previous = n;
  }
  return out;
}

/** The closing call to action. Every page ends with one; there is one action. */
export function CallToAction({
  title = "Tell us what you need landed, and where.",
  body = "Send the specification, the destination port and the volume you have in mind. " +
    "A named person on the trade desk replies with a costed offer — not a brochure.",
}: {
  title?: string;
  body?: string;
}) {
  return (
    <section class="cta">
      <div class="shell shell--wide cta__grid">
        <div>
          <h2 class="cta__title">{title}</h2>
          <p class="cta__body">{body}</p>
        </div>
        <div class="cta__actions">
          <a class="btn btn--primary" href="/quote">
            Request a quote
          </a>
          <a class="btn btn--ghost" href="/contact">
            Talk to the desk
          </a>
        </div>
      </div>
    </section>
  );
}

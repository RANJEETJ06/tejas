/**
 * The catalogue, and every query the site makes against it.
 *
 * Data lives in `divisions/`, one file per division. Nothing outside this
 * module reaches into those files directly, so the shape of the data and the
 * shape of the queries can change independently.
 *
 * Indexes are built once at module load. The whole catalogue is a few hundred
 * objects held in the server process, so a lookup is a Map hit — there is no
 * database here to be slow, and adding one later would not change these
 * signatures.
 */

import { agro } from "./divisions/agro.ts";
import { spices } from "./divisions/spices.ts";
import { dairy } from "./divisions/dairy.ts";
import { fashion } from "./divisions/fashion.ts";
import { jewellery } from "./divisions/jewellery.ts";
import { home } from "./divisions/home.ts";
import { electronics } from "./divisions/electronics.ts";
import type { CatalogEntry, Category, Division, Incoterm, Product } from "./types.ts";

/** Display order is the order of the division index — 01 through 07. */
export const DIVISIONS: readonly Division[] = [
  agro,
  spices,
  dairy,
  fashion,
  jewellery,
  home,
  electronics,
];

const divisionBySlug = new Map(DIVISIONS.map((division) => [division.slug, division]));

const entryBySKU = new Map<string, CatalogEntry>();
const allEntries: CatalogEntry[] = [];

for (const division of DIVISIONS) {
  for (const category of division.categories) {
    for (const product of category.products) {
      if (entryBySKU.has(product.sku)) {
        // A duplicate SKU would make /products/[sku] resolve to whichever copy
        // happened to be indexed last, and the quote form would attach the
        // wrong specification. Failing at load is the cheap version of this bug.
        throw new Error(`Duplicate SKU in catalogue: ${product.sku}`);
      }
      const entry: CatalogEntry = { product, division, category };
      entryBySKU.set(product.sku, entry);
      allEntries.push(entry);
    }
  }
}

export const CATEGORY_COUNT = DIVISIONS.reduce((n, d) => n + d.categories.length, 0);
export const PRODUCT_COUNT = allEntries.length;

export function getDivision(slug: string): Division | undefined {
  return divisionBySlug.get(slug);
}

export function getCategory(
  divisionSlug: string,
  categorySlug: string,
): { division: Division; category: Category } | undefined {
  const division = divisionBySlug.get(divisionSlug);
  const category = division?.categories.find((c) => c.slug === categorySlug);
  return division && category ? { division, category } : undefined;
}

/** SKU lookup is case-insensitive so a URL typed in lower case still resolves. */
export function getEntry(sku: string): CatalogEntry | undefined {
  return entryBySKU.get(sku.toUpperCase());
}

export function allProducts(): readonly CatalogEntry[] {
  return allEntries;
}

export function featuredProducts(limit?: number): readonly CatalogEntry[] {
  const featured = allEntries.filter((entry) => entry.product.featured);
  return limit === undefined ? featured : featured.slice(0, limit);
}

/** Products in a division, flattened across its categories. */
export function productsInDivision(divisionSlug: string): readonly CatalogEntry[] {
  return allEntries.filter((entry) => entry.division.slug === divisionSlug);
}

/**
 * Related lines for a product page: same category first, then the rest of the
 * division. Never the product itself.
 */
export function relatedTo(sku: string, limit = 3): readonly CatalogEntry[] {
  const entry = getEntry(sku);
  if (!entry) return [];

  const sameCategory = allEntries.filter(
    (other) =>
      other.product.sku !== entry.product.sku &&
      other.category.slug === entry.category.slug &&
      other.division.slug === entry.division.slug,
  );
  const sameDivision = allEntries.filter(
    (other) =>
      other.product.sku !== entry.product.sku &&
      other.division.slug === entry.division.slug &&
      other.category.slug !== entry.category.slug,
  );

  return [...sameCategory, ...sameDivision].slice(0, limit);
}

export interface CatalogQuery {
  /** Free text across name, summary, SKU, grade, origin and tags. */
  q?: string;
  division?: string;
  category?: string;
  incoterm?: string;
  /** Certification label, matched exactly against the product's list. */
  certification?: string;
}

export interface CatalogPage {
  results: readonly CatalogEntry[];
  total: number;
  page: number;
  pages: number;
  perPage: number;
}

export const PER_PAGE = 12;

/**
 * Filter the catalogue.
 *
 * Every filter is an AND, and an unrecognised value narrows to nothing rather
 * than being ignored — a filter the user can see but that does not apply is
 * worse than an empty result they can clear.
 */
export function search(query: CatalogQuery): readonly CatalogEntry[] {
  const terms = tokenize(query.q);

  return allEntries.filter((entry) => {
    if (query.division && entry.division.slug !== query.division) return false;
    if (query.category && entry.category.slug !== query.category) return false;
    if (query.incoterm && !entry.product.incoterms.includes(query.incoterm as Incoterm)) {
      return false;
    }
    if (query.certification && !entry.product.certifications.includes(query.certification)) {
      return false;
    }
    if (terms.length === 0) return true;

    const haystack = searchText(entry);
    return terms.every((term) => haystack.includes(term));
  });
}

/** `search()` plus pagination, which is what the catalogue route actually wants. */
export function searchPaged(query: CatalogQuery, page: number): CatalogPage {
  const results = search(query);
  const pages = Math.max(1, Math.ceil(results.length / PER_PAGE));
  // Clamped rather than 404ing: ?page=99 on a filter that just narrowed is a
  // stale link, not a wrong one.
  const current = Math.min(Math.max(1, page), pages);
  const start = (current - 1) * PER_PAGE;

  return {
    results: results.slice(start, start + PER_PAGE),
    total: results.length,
    page: current,
    pages,
    perPage: PER_PAGE,
  };
}

/** Every incoterm in use, in the conventional near-to-far order. */
export const INCOTERM_ORDER: readonly Incoterm[] = ["EXW", "FOB", "CFR", "CIF", "DAP", "DDP"];

export function incotermFacets(): readonly Incoterm[] {
  const present = new Set<Incoterm>();
  for (const entry of allEntries) for (const term of entry.product.incoterms) present.add(term);
  return INCOTERM_ORDER.filter((term) => present.has(term));
}

/** Certification labels, most common first — the useful ones sort to the top. */
export function certificationFacets(limit = 12): readonly string[] {
  const counts = new Map<string, number>();
  for (const entry of allEntries) {
    for (const cert of entry.product.certifications) {
      counts.set(cert, (counts.get(cert) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([cert]) => cert);
}

/** Categories available for a division, or all of them when none is chosen. */
export function categoryFacets(divisionSlug?: string): readonly Category[] {
  if (!divisionSlug) return DIVISIONS.flatMap((division) => division.categories);
  return divisionBySlug.get(divisionSlug)?.categories ?? [];
}

function searchText(entry: CatalogEntry): string {
  const { product, division, category } = entry;
  return [
    product.sku,
    product.name,
    product.summary,
    product.grade,
    product.origin,
    product.hsCode,
    division.name,
    category.name,
    ...product.tags,
    ...product.certifications,
  ]
    .join(" ")
    .toLowerCase();
}

function tokenize(q: string | undefined): string[] {
  if (!q) return [];
  return q
    .toLowerCase()
    .split(/[^a-z0-9.]+/)
    .filter((term) => term.length > 1)
    .slice(0, 8);
}

export type { CatalogEntry, Category, Division, Incoterm, Product };
export { MODE_LABEL } from "./types.ts";

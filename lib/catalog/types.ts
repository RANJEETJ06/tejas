/**
 * The content model behind every catalogue page.
 *
 * Three levels, and no more: division -> category -> product. Pages, the
 * sitemap, the filter facets and the quote form all read from these types, so
 * adding a product is a data edit rather than a template edit.
 */

/** A shipping term the desk will quote against. */
export type Incoterm = "EXW" | "FOB" | "CFR" | "CIF" | "DAP" | "DDP";

/** How a product moves. Drives the icon and the logistics note on a card. */
export type Mode = "reefer" | "dry-container" | "air-freight" | "secure-courier";

export interface Division {
  slug: string;
  /** Two-digit index used as a display motif — 01 through 07. */
  index: string;
  name: string;
  /** One line, sentence case, no full stop. Used under the heading. */
  strapline: string;
  /** Two or three sentences for the division page intro. */
  overview: string;
  /** Short label for nav and breadcrumbs when the full name is too long. */
  short: string;
  /** Accent hue (OKLCH hue angle) — see lib/styles/00-tokens.css. */
  hue: number;
  /** Path to the division's SVG plate in public/img. */
  image: string;
  /** Non-obvious things a buyer asks before the first order. */
  highlights: readonly string[];
  categories: readonly Category[];
}

export interface Category {
  slug: string;
  name: string;
  /** One line describing what sits inside. */
  summary: string;
  products: readonly Product[];
}

export interface Product {
  /** Stable internal code. Also the URL segment: /products/AGF-1120. */
  sku: string;
  name: string;
  /** One or two sentences. No marketing superlatives — buyers skim these. */
  summary: string;
  /** Grade, variety, cut, karat — whatever distinguishes this line. */
  grade: string;
  origin: string;
  /** Retail or export pack, exactly as it ships. */
  packing: string;
  /** Minimum order quantity, with unit. */
  moq: string;
  /** Working days from confirmed order to gate-in. */
  leadTime: string;
  /** Harmonised System code, six or eight digit. */
  hsCode: string;
  incoterms: readonly Incoterm[];
  mode: Mode;
  /** Empty for non-perishables. */
  shelfLife?: string;
  certifications: readonly string[];
  /** Free-text search keywords beyond the name. */
  tags: readonly string[];
  /** Surfaced on the home page and division page. At most two per division. */
  featured?: boolean;
}

/** A product joined to the division and category it was found under. */
export interface CatalogEntry {
  product: Product;
  division: Division;
  category: Category;
}

export const MODE_LABEL: Record<Mode, string> = {
  reefer: "Reefer container",
  "dry-container": "Dry container",
  "air-freight": "Air freight",
  "secure-courier": "Insured secure courier",
};

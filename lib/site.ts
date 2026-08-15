/**
 * Brand, contact and navigation constants.
 *
 * One module so a change of address or phone number is a one-line edit rather
 * than a search across templates.
 */

/**
 * The public origin of this site.
 *
 * Set SITE_URL in the environment for anything that is not local development.
 * Absolute URLs — canonical links, og:image, the sitemap — are built from it.
 */
export const SITE_URL = Bun.env.SITE_URL ?? "http://localhost:3000";

/** Absolute URL for a path on this site. */
export function siteURL(path: string): string {
  return SITE_URL + path;
}

export const SITE = {
  name: "Anvaya Overseas",
  legalName: "Anvaya Overseas Trading Pvt. Ltd.",
  tagline: "Seven divisions. One export desk.",
  description:
    "A quote-only B2B export house shipping agro, spices, dairy, fashion, jewellery, " +
    "home and electrical goods to importers, distributors and retail chains worldwide.",
  founded: 2006,
  /** Used in the footer, the schema.org block and the contact page. */
  address: {
    line1: "Unit 14, Dockside Trade Centre",
    line2: "Sector 19, Vashi",
    city: "Navi Mumbai",
    region: "Maharashtra",
    postalCode: "400703",
    country: "India",
  },
  /** Not a real number — replace before this goes anywhere public. */
  phone: "+91 22 4000 1200",
  phoneHref: "tel:+912240001200",
  email: "trade@anvaya-overseas.example",
  responseTime: "one business day",
  /** Roughly the port the goods actually leave from. Used as a design motif. */
  port: { name: "JNPT / Nhava Sheva", code: "INNSA", lat: "18.9490° N", lon: "72.9525° E" },
} as const;

export type NavLink = { label: string; href: string };

export const PRIMARY_NAV: readonly NavLink[] = [
  { label: "Divisions", href: "/divisions" },
  { label: "Catalogue", href: "/products" },
  { label: "Markets", href: "/markets" },
  { label: "Capabilities", href: "/capabilities" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

/** Headline numbers. Kept here so the home page and About cannot disagree. */
export const STATS: readonly { value: string; label: string; note: string }[] = [
  { value: "19", label: "Years exporting", note: `Trading since ${SITE.founded}` },
  { value: "54", label: "Destination markets", note: "Across six continents" },
  { value: "7", label: "Business divisions", note: "42 product categories" },
  { value: "3", label: "Consolidation hubs", note: "Nhava Sheva, Mundra, Chennai" },
];

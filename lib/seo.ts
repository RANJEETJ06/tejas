/**
 * Metadata helpers layered over the framework's `seo()`.
 *
 * `seo()` already emits exactly the tags it is given and nothing for the fields
 * it is not, so there is no wrapper here that hides it. What this module adds is
 * the site-wide constants — the site name, the social image, the organisation
 * block — that would otherwise be retyped on every page and drift apart.
 */

import { SITE, siteURL } from "./site.ts";
import type { CatalogEntry, Division } from "./catalog/index.ts";

export interface SocialImage {
  src: string;
  width: number;
  height: number;
  alt?: string;
}

/** One 1200x630 plate, shared by every page that does not have a better one. */
export const SOCIAL_IMAGE: SocialImage = {
  src: "/img/og-default.svg",
  width: 1200,
  height: 630,
};

export const THEME_COLOR = "#f7f3ea";

/**
 * Open Graph defaults every page merges into its own call.
 *
 * The image is passed whole rather than as a path, because `og:image:width` and
 * `og:image:height` have to describe the file actually referenced — a division
 * plate is 800x600, and inheriting the 1200x630 of the default would tell every
 * network to lay out a card for an image that does not exist.
 */
export function openGraphDefaults(image: SocialImage = SOCIAL_IMAGE) {
  return {
    siteName: SITE.name,
    locale: "en_IN",
    image: image.src,
    imageWidth: image.width,
    imageHeight: image.height,
    imageAlt: image.alt ?? `${SITE.name} — ${SITE.tagline}`,
  };
}

/** The social image for a division: its own plate, at the plate's real size. */
export function divisionSocialImage(division: Division): SocialImage {
  return {
    src: division.image,
    width: 800,
    height: 600,
    alt: `${division.name} — ${division.strapline}`,
  };
}

/**
 * The organisation block, emitted once on the home page.
 *
 * Repeating it on every page is legal but pointless: Google consolidates on the
 * one it finds at the site root, and duplicating it only grows every response.
 */
export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE.legalName,
    alternateName: SITE.name,
    url: siteURL("/"),
    description: SITE.description,
    foundingDate: String(SITE.founded),
    address: {
      "@type": "PostalAddress",
      streetAddress: `${SITE.address.line1}, ${SITE.address.line2}`,
      addressLocality: SITE.address.city,
      addressRegion: SITE.address.region,
      postalCode: SITE.address.postalCode,
      addressCountry: "IN",
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      telephone: SITE.phone,
      email: SITE.email,
      areaServed: "Worldwide",
      availableLanguage: ["en", "hi", "gu"],
    },
  };
}

/**
 * Breadcrumb structured data.
 *
 * Worth emitting because Google renders it in the result itself, which is one
 * of the few schema types with a visible payoff.
 */
export function breadcrumbJsonLd(trail: readonly { label: string; href: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.label,
      item: siteURL(crumb.href),
    })),
  };
}

/**
 * Product structured data, with no `offers` block.
 *
 * Deliberate: this is a quote-only catalogue, and an offer without a price is
 * an invalid offer. Claiming one would fail validation and misrepresent how the
 * business actually sells.
 */
export function productJsonLd(entry: CatalogEntry) {
  const { product, division, category } = entry;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.summary,
    category: `${division.name} / ${category.name}`,
    url: siteURL(`/products/${product.sku}`),
    countryOfOrigin: "IN",
    brand: { "@type": "Brand", name: SITE.name },
    manufacturer: { "@type": "Organization", name: SITE.legalName },
    additionalProperty: [
      property("Grade", product.grade),
      property("Origin", product.origin),
      property("Packing", product.packing),
      property("Minimum order quantity", product.moq),
      property("Lead time", product.leadTime),
      property("HS code", product.hsCode),
      property("Incoterms", product.incoterms.join(", ")),
    ],
  };
}

export function divisionJsonLd(division: Division) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: division.name,
    description: division.overview,
    url: siteURL(`/divisions/${division.slug}`),
    isPartOf: { "@type": "WebSite", name: SITE.name, url: siteURL("/") },
  };
}

function property(name: string, value: string) {
  return { "@type": "PropertyValue", name, value };
}

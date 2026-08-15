/**
 * Destination markets, and what actually differs between them.
 *
 * The useful thing on a markets page is not a flag grid — it is the compliance
 * mark, the transit time and the documentation a buyer in that region has to
 * produce. That is what this table holds.
 */

export interface Market {
  slug: string;
  name: string;
  /** Representative destinations, not an exhaustive list. */
  countries: readonly string[];
  /** Port-to-port sea transit from Nhava Sheva. */
  transit: string;
  /** The conformity mark or registration that gates entry. */
  compliance: readonly string[];
  /** Divisions that ship most into this region, by slug. */
  leadingDivisions: readonly string[];
  note: string;
}

export const MARKETS: readonly Market[] = [
  {
    slug: "gcc-mena",
    name: "GCC & MENA",
    countries: ["UAE", "Saudi Arabia", "Oman", "Qatar", "Kuwait", "Bahrain", "Egypt"],
    transit: "4–8 days to Jebel Ali, 9–12 to Jeddah",
    compliance: ["SASO / SABER", "ESMA", "Halal certification", "Arabic labelling"],
    leadingDivisions: ["agro-fresh-produce", "dairy-milk", "spices-seasonings"],
    note:
      "Our largest region by volume. SABER registration is done before the container is " +
      "booked — a shipment that arrives without it sits at the port at your cost.",
  },
  {
    slug: "eu-uk",
    name: "European Union & UK",
    countries: ["Germany", "Netherlands", "France", "Spain", "Italy", "United Kingdom"],
    transit: "18–24 days to Rotterdam, 20–26 to Felixstowe",
    compliance: ["CE / UKCA", "EU 10/2011 food contact", "EORI number", "TRACES NT for dairy"],
    leadingDivisions: ["spices-seasonings", "fashion-lifestyle", "home-essentials"],
    note:
      "Residue limits are the binding constraint on food lines. We test to EU MRLs before " +
      "loading rather than defending a lot after it is rejected at the border post.",
  },
  {
    slug: "north-america",
    name: "North America",
    countries: ["United States", "Canada", "Mexico"],
    transit: "22–28 days to New York, 30–35 to Los Angeles",
    compliance: ["FDA registration & FSVP", "Prior Notice", "CBP bond", "Prop 65 (California)"],
    leadingDivisions: ["agro-fresh-produce", "jewellery", "home-essentials"],
    note:
      "Your FSVP importer of record has to be named before the first shipment. We supply the " +
      "supplier verification pack that your FSVP agent will ask for.",
  },
  {
    slug: "asean-east-asia",
    name: "ASEAN & East Asia",
    countries: ["Singapore", "Malaysia", "Indonesia", "Vietnam", "Japan", "South Korea"],
    transit: "8–14 days to Singapore, 18–24 to Yokohama",
    compliance: ["Halal (MUI / JAKIM)", "Japan positive list", "K-Food import clearance"],
    leadingDivisions: ["agro-fresh-produce", "spices-seasonings", "electronics-electrical"],
    note:
      "Japan's positive-list system is the strictest residue regime we ship into. Sesame and " +
      "spice lots destined there get a separate pre-shipment panel.",
  },
  {
    slug: "africa",
    name: "West, East & Southern Africa",
    countries: ["Nigeria", "Kenya", "Tanzania", "Ghana", "South Africa", "Ethiopia"],
    transit: "16–22 days to Lagos, 12–16 to Mombasa",
    compliance: ["SONCAP (Nigeria)", "PVoC / KEBS (Kenya)", "COC pre-shipment inspection"],
    leadingDivisions: ["dairy-milk", "home-essentials", "electronics-electrical"],
    note:
      "Almost everything here needs a pre-shipment certificate of conformity. We book the " +
      "inspection at the same time as the container, because doing it afterwards means a re-book.",
  },
  {
    slug: "latam",
    name: "Latin America",
    countries: ["Brazil", "Chile", "Peru", "Colombia", "Argentina"],
    transit: "28–35 days to Santos, 32–40 to Callao",
    compliance: ["ANVISA (Brazil)", "INVIMA (Colombia)", "Spanish / Portuguese labelling"],
    leadingDivisions: ["spices-seasonings", "fashion-lifestyle", "jewellery"],
    note:
      "Long transits make packaging the deciding factor. Every LATAM programme gets a stack " +
      "and vibration test before the first full container.",
  },
  {
    slug: "oceania",
    name: "Australia & Oceania",
    countries: ["Australia", "New Zealand", "Fiji", "Papua New Guinea"],
    transit: "18–24 days to Melbourne, 22–28 to Auckland",
    compliance: ["Biosecurity import permit", "FSANZ labelling", "RCM for electrical"],
    leadingDivisions: ["agro-fresh-produce", "dairy-milk", "home-essentials"],
    note:
      "Biosecurity, not tariff, is the hurdle. Timber, basketry and natural-fibre lines need " +
      "fumigation certificates issued to the exact treatment schedule the permit specifies.",
  },
  {
    slug: "india-domestic",
    name: "India — Domestic Trade",
    countries: ["Pan-India distribution", "Modern trade", "HORECA"],
    transit: "3–7 days by road, 5–9 by rail",
    compliance: ["FSSAI", "BIS", "Legal Metrology packaged commodity rules"],
    leadingDivisions: ["home-essentials", "electronics-electrical", "spices-seasonings"],
    note:
      "The domestic desk runs on the same quote-only basis. Useful for buyers who want to " +
      "trial a line in India before committing to an export programme.",
  },
];

export function getMarket(slug: string): Market | undefined {
  return MARKETS.find((market) => market.slug === slug);
}

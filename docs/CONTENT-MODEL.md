# Content model

Three levels, and no more: **division → category → product**. Pages, the sitemap, search,
the filter facets and the quote form all read from the same objects, so adding a product is
a data edit rather than a template edit.

Types live in `lib/catalog/types.ts`. Data lives in `lib/catalog/divisions/*.ts`, one file
per division. Queries live in `lib/catalog/index.ts` — nothing outside that module reaches
into the division files.

## The current shape

| # | Division | Slug | Categories |
| --- | --- | --- | --- |
| 01 | Agro & Fresh Produce | `agro-fresh-produce` | 7 |
| 02 | Spices & Seasonings | `spices-seasonings` | 6 |
| 03 | Dairy & Milk Products | `dairy-milk` | 6 |
| 04 | Fashion & Lifestyle | `fashion-lifestyle` | 6 |
| 05 | Jewellery | `jewellery` | 5 |
| 06 | Home Essentials | `home-essentials` | 6 |
| 07 | Electronics & Electrical | `electronics-electrical` | 6 |

42 categories, 3 products each, 126 lines. The counts on the site are derived
(`CATEGORY_COUNT`, `PRODUCT_COUNT`) — they cannot drift from the data.

## Adding a product

Open the right division file and add to a category's `products` array:

```ts
{
  sku: "SPC-2107",                    // unique across the whole catalogue
  name: "Green Cardamom",
  summary:
    "Bold 8 mm cardamom from the Idukki hills, graded by size and colour, with volatile " +
    "oil declared on the certificate of analysis.",
  grade: "8 mm bold, 8% min volatile oil",
  origin: "Idukki, Kerala",
  packing: "10 kg carton with food-grade liner, or 50 g retail",
  moq: "250 kg",
  leadTime: "12-18 days",
  hsCode: "0908.31",
  incoterms: ["FOB", "CFR", "CIF"],
  mode: "dry-container",              // reefer | dry-container | air-freight | secure-courier
  shelfLife: "24 months",             // omit for non-perishables
  certifications: ["FSSAI", "BRCGS", "Spices Board"],
  tags: ["cardamom", "elaichi", "whole spice"],
  featured: false,                    // at most two per division
}
```

That is the whole change. The product now appears in its category and division pages, in
`/products` search and filters, in the sitemap, as an addable quote line, and — because
`routes/products/[sku].tsx` derives its `staticPaths()` from `allProducts()` — as its own
page in a static export.

### SKU convention

`XXX-DCNN` — three-letter division prefix, division digit, category digit, sequence.
`SPC-2204` is Spices (02), category 2 (Ground Spices), item 04. Not enforced in code, but
follow it; the SKU is what a buyer quotes on the phone.

**SKUs must be unique.** `lib/catalog/index.ts` throws at module load if two collide,
because a duplicate would make `/products/[sku]` resolve to whichever copy was indexed last
and attach the wrong specification to a quote line.

## Adding a category

Add to the division's `categories` array:

```ts
{
  slug: "green-cardamom",
  name: "Cardamom & Vanilla",
  summary: "High-value aromatics, graded by size and volatile oil.",
  products: [ /* … */ ],
}
```

The slug becomes `/divisions/<division>/<category>` and a value in the catalogue's category
filter. Keep it kebab-case and stable — changing it breaks inbound links.

## Adding a division

1. Create `lib/catalog/divisions/<name>.ts` exporting a `Division`.
2. Register it in the `DIVISIONS` array in `lib/catalog/index.ts` — **order is display
   order**, and `index` (`"08"`) should match.
3. Add an accent block to `lib/styles/00-tokens.css`:

   ```css
   [data-division="your-slug"] {
     --accent: #4a3f6b;
     --accent-wash: #ebe8f4;
   }
   ```

   This cannot be an inline style — the CSP blocks style attributes. See CLAUDE.md §1.
4. Nothing to do for static export — `staticPaths()` in both division routes reads
   `DIVISIONS`, so the new division and its categories are prerendered automatically.
5. Add an 800×600 SVG plate at `public/img/divisions/<name>.svg` and point `image` at it.
   The plates follow a house pattern: hairline grid, one technical motif drawn from what
   the division actually does, division number and name in mono, a 2 px rule under the
   title.

## Field notes

Buyers skim these for numbers, so write them like a specification sheet, not a brochure.

| Field | Guidance |
| --- | --- |
| `summary` | One or two sentences. Say what distinguishes this line, not that it is high quality. |
| `grade` | The value the contract is written against — variety, calibre, purity, karat, wattage. |
| `moq` | With units, in the form the trade uses: "1 x 40 ft HR reefer", "500 g aggregate metal weight". |
| `leadTime` | A range in days from confirmed order. Note seasonality here if it applies. |
| `hsCode` | Six or eight digit. Indicative — the product page says so, because the buyer's broker decides. |
| `incoterms` | Only terms the desk will actually quote. Precious metals are `EXW`/`CIF`/`DDP`, never `FOB`. |
| `tags` | Search keywords beyond the name: synonyms, local names, grade codes (`jeera`, `w240`, `916`). |
| `featured` | Surfaces on the home page. At most two per division, or the section stops meaning anything. |

## Markets

`lib/markets.ts` is a separate table — eight destination regions with transit times from
Nhava Sheva and the conformity marks that gate entry. `leadingDivisions` holds division
slugs and is resolved through `getDivision()`, so a renamed division shows up as a missing
link rather than a broken page.

## What never goes in the catalogue

**Prices.** Not a number, not a range, not "from". The business quotes against volume,
port, packing, incoterm and — for metals and crops — the rate on the day. The product
structured data omits `offers` for the same reason: an offer without a price is invalid,
and claiming one would misrepresent how the business sells.

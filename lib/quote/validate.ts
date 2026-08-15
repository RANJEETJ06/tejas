/**
 * Server-side validation for a quote submission.
 *
 * The browser also validates, and that validation is a convenience — this is
 * the one that decides. A request arriving straight at `/api/quote` with no
 * form in front of it gets checked identically.
 */

import { MAX_LINES, type QuoteErrors, type QuoteLine, type QuoteRequest } from "./types.ts";

/** Longest value any single text field may carry, in characters. */
const LIMITS = {
  company: 120,
  contact: 120,
  email: 200,
  phone: 40,
  country: 80,
  incoterm: 8,
  destinationPort: 120,
  reference: 60,
  message: 4_000,
} as const;

/**
 * Pull a `QuoteRequest` out of submitted form data.
 *
 * Lines arrive as a JSON string in a hidden field, written by the quote-builder
 * island. A buyer with JavaScript disabled submits no lines at all and writes
 * what they want in the message — which is why lines are optional and the
 * message is not.
 */
export function parseQuote(form: FormData): QuoteRequest {
  return {
    company: text(form, "company", LIMITS.company),
    contact: text(form, "contact", LIMITS.contact),
    email: text(form, "email", LIMITS.email),
    phone: text(form, "phone", LIMITS.phone),
    country: text(form, "country", LIMITS.country),
    incoterm: text(form, "incoterm", LIMITS.incoterm),
    destinationPort: text(form, "destinationPort", LIMITS.destinationPort),
    reference: text(form, "reference", LIMITS.reference),
    message: text(form, "message", LIMITS.message),
    lines: parseLines(form),
  };
}

export function validateQuote(quote: QuoteRequest): QuoteErrors {
  const errors: QuoteErrors = {};

  if (quote.company.length < 2) errors.company = "Tell us the company placing the enquiry.";
  if (quote.contact.length < 2) errors.contact = "We need a name to address the quote to.";
  if (!isEmail(quote.email)) errors.email = "Enter a business email we can reply to.";
  if (quote.country.length < 2) errors.country = "Destination country decides the compliance pack.";

  // A submission with neither lines nor a message is an empty enquiry — there
  // is nothing for the desk to price.
  if (quote.lines.length === 0 && quote.message.trim().length < 10) {
    errors.message =
      "Add at least one product to your request, or describe what you are looking for.";
  }

  if (quote.lines.length > MAX_LINES) {
    errors.form = `A request can carry ${MAX_LINES} lines. Split larger enquiries, or email us directly.`;
  }

  return errors;
}

export function hasErrors(errors: QuoteErrors): boolean {
  return Object.keys(errors).length > 0;
}

/**
 * A short human-readable reference for the acknowledgement.
 *
 * Not a security token and not a database key — it exists so a buyer chasing
 * their enquiry by phone has something to quote.
 */
export function referenceCode(now = new Date()): string {
  const stamp =
    String(now.getUTCFullYear()).slice(2) +
    String(now.getUTCMonth() + 1).padStart(2, "0") +
    String(now.getUTCDate()).padStart(2, "0");
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ANV-${stamp}-${suffix}`;
}

function text(form: FormData, field: string, limit: number): string {
  const value = form.get(field);
  return typeof value === "string" ? value.trim().slice(0, limit) : "";
}

/**
 * Email checking that rejects what is obviously wrong and accepts the rest.
 *
 * A stricter pattern here would reject valid addresses, and the address is
 * verified for real the moment someone replies to it.
 */
function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

/**
 * Rebuild the line items from the two fields the quote builder submits.
 *
 * `lines` carries the list itself as JSON. Quantities arrive separately, one
 * ordinary `qty:<SKU>` input per row, and win over anything in the JSON — they
 * are what the buyer typed most recently, and they are also the only part a
 * buyer without JavaScript could not have sent.
 */
function parseLines(form: FormData): QuoteLine[] {
  const raw = form.get("lines");
  if (typeof raw !== "string" || raw === "") return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((item): item is Partial<QuoteLine> => typeof item === "object" && item !== null)
      .filter((item) => typeof item.sku === "string" && item.sku.length > 0)
      .slice(0, MAX_LINES)
      .map((item) => {
        const sku = String(item.sku).slice(0, 24);
        const typed = form.get(`qty:${sku}`);

        return {
          sku,
          name: String(item.name ?? "").slice(0, 160),
          division: String(item.division ?? "").slice(0, 80),
          quantity: (typeof typed === "string" ? typed : String(item.quantity ?? ""))
            .trim()
            .slice(0, 80),
        };
      });
  } catch {
    return [];
  }
}

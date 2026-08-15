/**
 * Where a submitted quote request goes.
 *
 * Append-only JSONL on disk, and a line on the server log. That is genuinely
 * enough for a desk that answers enquiries by email, and it has the property
 * that matters most for an enquiry you cannot re-collect: a failed write is
 * loud rather than silent.
 *
 * Swapping this for a database, a CRM webhook or an SMTP send means replacing
 * `record()` — nothing else in the project touches the filesystem.
 */

import { appendFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import type { QuoteRequest } from "./types.ts";

/** Override with QUOTE_LOG to write somewhere the deployment can persist. */
const LOG_PATH = resolve(Bun.env.QUOTE_LOG ?? "data/quotes.jsonl");

export interface StoredQuote extends QuoteRequest {
  /**
   * Our acknowledgement code. Named distinctly from `reference`, which is the
   * buyer's own purchase-order number — spreading the request and then writing
   * `reference` would silently replace theirs with ours, and theirs is the one
   * they will quote back at us.
   */
  quoteReference: string;
  receivedAt: string;
  /** Trimmed — enough to spot a flood, not enough to build a profile. */
  userAgent: string;
}

export async function record(
  quote: QuoteRequest,
  quoteReference: string,
  request: Request,
): Promise<StoredQuote> {
  const stored: StoredQuote = {
    ...quote,
    quoteReference,
    receivedAt: new Date().toISOString(),
    userAgent: (request.headers.get("user-agent") ?? "").slice(0, 200),
  };

  await mkdir(dirname(LOG_PATH), { recursive: true });
  await appendFile(LOG_PATH, JSON.stringify(stored) + "\n", "utf8");

  console.log(
    `[quote] ${quoteReference} — ${stored.company} (${stored.country}), ` +
      `${stored.lines.length} line(s), reply to ${stored.email}` +
      (stored.reference ? `, their ref ${stored.reference}` : ""),
  );

  return stored;
}

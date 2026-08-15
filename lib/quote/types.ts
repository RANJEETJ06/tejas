/**
 * Shapes shared by the browser-side quote list and the server-side handler.
 *
 * Kept free of Bun and DOM APIs so both sides can import it: this module is
 * bundled into islands *and* linked into the server.
 */

/** One line a buyer has added to their request. */
export interface QuoteLine {
  sku: string;
  name: string;
  /** Division name, carried so the list can be shown without a catalogue lookup. */
  division: string;
  /** Free text — "2 x 40 ft", "5,000 kg", "trial pallet". Buyers do not think in units. */
  quantity: string;
}

export interface QuoteRequest {
  company: string;
  contact: string;
  email: string;
  phone: string;
  country: string;
  /** Incoterm the buyer wants the quote against. Empty means "advise us". */
  incoterm: string;
  destinationPort: string;
  /** Buyer's own reference, echoed back on the acknowledgement. */
  reference: string;
  message: string;
  lines: QuoteLine[];
}

/** Field name -> message. Empty object means the submission is valid. */
export type QuoteErrors = Partial<Record<keyof QuoteRequest | "form", string>>;

/** The key the browser-side list is stored under. */
export const QUOTE_STORAGE_KEY = "anvaya.quote.v1";

/** Fired on `window` whenever the list changes, so other islands can re-read it. */
export const QUOTE_CHANGE_EVENT = "anvaya:quote-change";

/** More lines than this is a catalogue request, not a quote request. */
export const MAX_LINES = 40;

import { clear, load } from "../lib/quote/list.ts";

/**
 * Empties the quote list once the request has been accepted.
 *
 * Rendered only on the acknowledgement page. Clearing on the server is not an
 * option — the list never left the buyer's device, which is the point of it —
 * so the one place that can reset it is a small island on the page that only
 * loads after a successful submission.
 */
export default function ClearQuote() {
  load();
  clear();

  return (
    <p class="field__hint">
      Your quote list has been cleared on this device. Nothing else about your visit was stored.
    </p>
  );
}

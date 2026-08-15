import { computed } from "stoneware/signals";
import { lines, load } from "../lib/quote/list.ts";

/**
 * The header link to the quote request, with a count of what is on the list.
 *
 * Hydrated `client:idle`: it is chrome, not content, and nothing about the page
 * is wrong before it wakes up — the link works as a plain anchor from first
 * paint and only the count is missing.
 */
export default function QuoteBadge() {
  load();

  const count = computed(() => lines.value.length);
  // An empty badge is hidden by CSS on the data attribute rather than removed,
  // so the node stays put and only its visibility changes.
  const isEmpty = computed(() => String(lines.value.length === 0));

  return (
    <a class="quote-badge" href="/quote">
      <span>Quote</span>
      <span class="quote-badge__count" data-empty={isEmpty}>
        {count}
      </span>
    </a>
  );
}

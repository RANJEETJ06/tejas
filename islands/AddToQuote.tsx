import { computed } from "stoneware/signals";
import { has, load, toggle } from "../lib/quote/list.ts";

export interface AddToQuoteProps {
  sku: string;
  name: string;
  division: string;
  /** Cards use the compact button; the product page uses the full-width one. */
  wide?: boolean;
}

/**
 * Add or remove one line from the quote request.
 *
 * Rendered `client:visible` on cards, so a catalogue page of twelve products
 * fetches the chunk once and hydrates the buttons as they scroll into view
 * rather than all at once on load.
 */
export default function AddToQuote({ sku, name, division, wide }: AddToQuoteProps) {
  load();

  const inList = computed(() => has(sku));
  const label = computed(() => (has(sku) ? "In your quote ✓" : "Add to quote"));
  const pressed = computed(() => String(has(sku)));

  return (
    <button
      type="button"
      class={`btn btn--small add-quote${wide ? " btn--full" : ""}`}
      data-in-list={pressed}
      aria-pressed={pressed}
      aria-label={inList.value ? `Remove ${name} from your quote` : `Add ${name} to your quote`}
      onClick={() => toggle({ sku, name, division, quantity: "" })}
    >
      {label}
    </button>
  );
}

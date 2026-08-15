import { computed } from "stoneware/signals";
import { clear, lines, load, remove, setQuantity } from "../lib/quote/list.ts";

/**
 * The line items on the quote form.
 *
 * Two fields carry the data to the server, and they are split on purpose:
 *
 *  - a hidden `lines` field holding the list as JSON, rewritten only when a
 *    line is added or removed;
 *  - one ordinary `qty:<SKU>` input per row, which the server reads straight
 *    out of the form.
 *
 * Keeping quantity out of the reactive payload is what stops a keystroke from
 * rebuilding the rows underneath the field being typed into.
 */
export default function QuoteBuilder() {
  load();

  const payload = computed(() => JSON.stringify(lines.value));
  const count = computed(() => `${lines.value.length} line${lines.value.length === 1 ? "" : "s"}`);

  const body = computed(() =>
    lines.value.length === 0 ? (
      <p class="builder__empty">
        No products on the list yet. Browse the <a href="/products">catalogue</a> and add the
        lines you want priced — or just describe them in the message below.
      </p>
    ) : (
      lines.value.map((line) => (
        <div class="builder__line">
          <div>
            <span class="builder__sku">
              {line.sku}
              {line.division ? ` · ${line.division}` : ""}
            </span>
            <span class="builder__name">{line.name}</span>
          </div>

          <label>
            <span class="visually-hidden">Quantity for {line.name}</span>
            <input
              class="builder__qty"
              type="text"
              name={`qty:${line.sku}`}
              value={line.quantity}
              placeholder="e.g. 2 x 40 ft"
              autocomplete="off"
              onChange={(event: Event) =>
                setQuantity(line.sku, (event.target as HTMLInputElement).value)
              }
            />
          </label>

          <button
            type="button"
            class="builder__remove"
            aria-label={`Remove ${line.name}`}
            onClick={() => remove(line.sku)}
          >
            ✕
          </button>
        </div>
      ))
    ),
  );

  return (
    <div class="builder">
      <div class="builder__head">
        <span>Requested lines</span>
        <span>{count}</span>
      </div>

      {body}

      <input type="hidden" name="lines" value={payload} />

      <div class="builder__foot">
        <a class="btn btn--ghost btn--small" href="/products">
          Add more products
        </a>
        <button type="button" class="btn btn--ghost btn--small" onClick={() => clear()}>
          Clear list
        </button>
      </div>
    </div>
  );
}

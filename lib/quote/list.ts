/**
 * The buyer's quote list, held in the browser.
 *
 * Browser-only, and imported exclusively by islands. It is deliberately not a
 * server-side cart: nothing here is priced, nothing is reserved, and a list that
 * never leaves the device until the buyer submits it needs no session, no cookie
 * and no row in a database.
 *
 * One signal is exported and every island reads it. Because the islands are
 * bundled with code splitting on, they share this module instance rather than
 * each getting a private copy — which is what makes the header badge update when
 * a button three sections down is clicked.
 */

import { signal } from "stoneware/signals";
import { MAX_LINES, QUOTE_CHANGE_EVENT, QUOTE_STORAGE_KEY, type QuoteLine } from "./types.ts";

export const lines = signal<QuoteLine[]>([]);

/** Server render and first paint agree on "empty"; the real list arrives on hydration. */
let loaded = false;

/**
 * Read storage and start listening. Safe to call from an island body, which
 * runs on the server during SSR and again in the browser on hydration — hence
 * the environment check rather than a lifecycle hook the framework does not have.
 */
export function load(): QuoteLine[] {
  if (loaded || typeof window === "undefined") return lines.value;
  loaded = true;

  lines.value = read();

  // Another tab may own the same list. Mirroring `storage` keeps two open tabs
  // from silently disagreeing about what is in the request.
  window.addEventListener("storage", (event) => {
    if (event.key === QUOTE_STORAGE_KEY) lines.value = read();
  });
  window.addEventListener(QUOTE_CHANGE_EVENT, () => {
    lines.value = read();
  });

  return lines.value;
}

export function has(sku: string): boolean {
  return lines.value.some((line) => line.sku === sku);
}

export function add(line: QuoteLine): void {
  if (has(line.sku) || lines.value.length >= MAX_LINES) return;
  publish([...lines.value, line]);
}

export function remove(sku: string): void {
  publish(lines.value.filter((line) => line.sku !== sku));
}

export function toggle(line: QuoteLine): boolean {
  if (has(line.sku)) {
    remove(line.sku);
    return false;
  }
  add(line);
  return true;
}

export function clear(): void {
  publish([]);
}

/**
 * Record a typed quantity without republishing the list.
 *
 * Deliberately mutates in place and skips the signal assignment. Publishing
 * here would rebuild every row while the buyer is still moving between the
 * quantity fields, and the input they just clicked into would be replaced
 * underneath them. The DOM already shows what they typed; storage is the only
 * thing that needs catching up.
 */
export function setQuantity(sku: string, quantity: string): void {
  const current = lines.peek();
  const line = current.find((item) => item.sku === sku);
  if (!line) return;

  line.quantity = quantity;
  persist(current);
}

/** Update the signal, write storage, and tell the other islands. */
function publish(next: QuoteLine[]): void {
  lines.value = next;
  persist(next);
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(QUOTE_CHANGE_EVENT));
}

function persist(next: QuoteLine[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(QUOTE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Private browsing, or a full quota. The list still works for this page
    // view; losing it on reload beats throwing inside a click handler.
  }
}

/**
 * Read and validate what is in storage.
 *
 * Anything can be in localStorage — a half-written value, an older version of
 * this format, or something another script put there. Every field is checked
 * rather than trusted, and a value that does not parse resets to empty instead
 * of propagating a broken shape into the form.
 */
function read(): QuoteLine[] {
  try {
    const raw = localStorage.getItem(QUOTE_STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        (item): item is QuoteLine =>
          typeof item === "object" &&
          item !== null &&
          typeof (item as QuoteLine).sku === "string" &&
          typeof (item as QuoteLine).name === "string",
      )
      .slice(0, MAX_LINES)
      .map((item) => ({
        sku: item.sku,
        name: item.name,
        division: typeof item.division === "string" ? item.division : "",
        quantity: typeof item.quantity === "string" ? item.quantity : "",
      }));
  } catch {
    return [];
  }
}

# The quote flow

The only write path in the product. Everything else is a document.

## Shape

```
/products, /divisions/…, /products/[sku]
   AddToQuote island  →  lib/quote/list.ts  →  localStorage + one shared signal
                                             →  QuoteBadge updates in the header

/quote
   QuoteBuilder island renders the lines *inside* the <Form>
      hidden "lines"      JSON: sku, name, division
      per row "qty:<SKU>" an ordinary text input

POST /quote/submit          (CSRF already verified by the framework)
   parseQuote(form)         merges qty:<SKU> over the JSON
   validateQuote(quote)
      invalid → 303 /quote?fix=company,email        field names only
      valid   → record() appends to data/quotes.jsonl
              → 303 /quote/sent?ref=ANV-260815-WAAZ

/quote/sent
   ClearQuote island empties the list on this device
```

## The list lives in the browser

`lib/quote/list.ts` holds it in `localStorage` behind a single exported signal. It is
deliberately **not** a server-side cart: nothing is priced, nothing is reserved, and a list
that never leaves the device until submission needs no session, no cookie and no database
row. That is why the site has no accounts.

Every island imports the same module and — because the build has code splitting on — shares
one instance of it. A `window` event and the native `storage` event cover islands that
hydrate later and second tabs holding the same list.

Anything can end up in `localStorage`: a half-written value, an older format, something
another script put there. `read()` validates every field and resets to empty rather than
propagating a broken shape into the form.

## Quantity is handled separately, on purpose

`setQuantity()` mutates the line in place and **skips the signal assignment**. Publishing
would rebuild every row while the buyer is moving between quantity fields, replacing the
input under their cursor. The DOM already shows what they typed; only storage needs
catching up. `add`, `remove` and `clear` publish normally.

The value then travels as an ordinary `qty:<SKU>` form field. The server merges those over
the hidden JSON, and they win — they are what the buyer typed most recently, and the only
part a buyer without JavaScript could have sent.

This is verified: after a `change` event, the row node is the same object it was before.

## Validation happens twice, and the server decides

The browser validates through ordinary HTML attributes — `required`, `type="email"`,
`maxlength`. That is a convenience.

`lib/quote/validate.ts` is the one that decides, and it runs identically for a request that
arrives straight at `/quote/submit` with no form in front of it. Every field is length-capped
at parse time; a submission with neither lines nor a message is rejected as an empty
enquiry.

## Why rejection is a redirect with field names only

The framework gives pages no way to set response headers and middleware no way to wrap a
response — that is a deliberate design decision protecting the single security-header exit
point. So the flash-cookie pattern is unavailable, and a route is a page *or* an action,
never both, so the form cannot handle its own POST.

That leaves the redirect. It carries **field names and nothing else**:

```
303 → /quote?fix=company,contact,email,country,message
```

Values are not echoed. A query string lands in browser history and in server access logs,
and an email address and phone number belong in neither. The buyer's Back button restores
what they typed, and the line items come back on their own because they live in
`localStorage` rather than in the request.

The page turns `fix` into a readable alert and marks those inputs `aria-invalid`.

## Storage

`lib/quote/store.ts` appends one JSON object per line to `data/quotes.jsonl` and logs a
summary. A failed write is **not** swallowed — an enquiry that cannot be re-collected must
fail loudly, so the handler catches, logs the error and sends the buyer back rather than
showing a thank-you for something that was lost.

Two references are recorded and they are not the same thing:

| Field | Meaning |
| --- | --- |
| `reference` | The buyer's own purchase-order number, as they typed it |
| `quoteReference` | Our acknowledgement code, `ANV-YYMMDD-XXXX` |

They are named distinctly because spreading the request and then writing `reference` would
silently replace the buyer's with ours — and theirs is the one they will quote back.

`data/` is gitignored. It contains real contact details; never commit it.

### Replacing the store

`record()` is the only function in the project that touches the filesystem. Swap its body
for an SMTP send, a CRM webhook or a database insert and nothing else changes. Do that
before deploying to a host with an ephemeral filesystem.

## Testing it by hand

1. `/products` — add two lines; the header badge should read `2`.
2. `/quote` — both lines appear with `qty:` inputs; type quantities.
3. Submit with a bad email — expect `?fix=email`, then Back restores the form.
4. Submit valid — expect `/quote/sent?ref=…`, and the badge drops to `0`.
5. `data/quotes.jsonl` — the last line must contain both SKUs **with quantities**, and
   both `reference` and `quoteReference`.

Step 5 is the one that matters. Both bugs found during the initial build were invisible
until the file was read: the builder was rendered outside the `<form>` so no lines were
submitted, and the generated reference overwrote the buyer's own.

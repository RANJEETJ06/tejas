/**
 * The quote submission handler.
 *
 * A server action, not a page: a route module that exports HTTP method handlers
 * is classified as an action and its default export, if any, is never called.
 * That is why the form and its handler are two files.
 *
 * CSRF is already verified by the time this runs — the framework does it in the
 * pipeline ahead of middleware, and `<Form>` puts the token in. Nothing here
 * has to remember to check.
 */

import type { ActionContext } from "stoneware";
import { record } from "../../lib/quote/store.ts";
import { hasErrors, parseQuote, referenceCode, validateQuote } from "../../lib/quote/validate.ts";

export async function POST({ request }: ActionContext): Promise<Response> {
  const form = await request.formData();
  const quote = parseQuote(form);
  const errors = validateQuote(quote);

  if (hasErrors(errors)) {
    // Field names only. The values stay out of the redirect for the reason
    // documented on the quote page: a query string is logged and kept in
    // history, and an email address does not belong in either.
    const fix = encodeURIComponent(Object.keys(errors).join(","));
    return redirect(`/quote?fix=${fix}`);
  }

  const reference = referenceCode();

  try {
    await record(quote, reference, request);
  } catch (error) {
    // An enquiry that cannot be re-collected must not be swallowed. Failing
    // loudly here sends the buyer to the contact page with their details
    // intact rather than showing a thank-you for something we lost.
    console.error("[quote] failed to record submission", error);
    return redirect("/quote?fix=form");
  }

  // 303 so the acknowledgement is a GET: a refresh re-reads the page instead of
  // re-posting the enquiry.
  return redirect(`/quote/sent?ref=${encodeURIComponent(reference)}`);
}

function redirect(location: string): Response {
  return new Response(null, {
    status: 303,
    headers: { Location: location, "Cache-Control": "no-store" },
  });
}

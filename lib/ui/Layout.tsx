import type { Child } from "stoneware";
import { Footer } from "./Footer.tsx";
import { Masthead } from "./Masthead.tsx";

export interface LayoutProps {
  /** Pathname of the current request, used for nav state. */
  path: string;
  /**
   * Division slug, when the page belongs to one. Sets the accent custom
   * properties on `<main>` — see the [data-division] blocks in
   * lib/styles/00-tokens.css. Accent cannot be an inline style: the default CSP
   * has no 'unsafe-inline' for styles, so a style attribute would be ignored.
   */
  division?: string;
  children?: Child;
}

/**
 * Page chrome, shared by every route.
 *
 * Returns a fragment rather than a whole `<html>` document. The framework wraps
 * it, injects the hashed stylesheet, and merges whatever the route's `head`
 * export produced — so no page has to remember to link the CSS, and there is
 * exactly one place the shell is defined.
 */
export function Layout({ path, division, children }: LayoutProps) {
  return (
    <>
      <a class="skip-link" href="#main">
        Skip to content
      </a>
      <Masthead path={path} />
      <main id="main" data-division={division}>
        {children}
      </main>
      <Footer />
    </>
  );
}

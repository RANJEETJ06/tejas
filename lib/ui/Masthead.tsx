import { PRIMARY_NAV, SITE } from "../site.ts";
import MobileNav from "../../islands/MobileNav.tsx";
import QuoteBadge from "../../islands/QuoteBadge.tsx";

export interface MastheadProps {
  /** Pathname of the page being rendered, for aria-current on the nav. */
  path: string;
}

/**
 * The manifest strip and the sticky masthead.
 *
 * Two islands live here and nothing else does: the drawer, which needs a
 * toggle, and the quote badge, which needs to read a list held in the browser.
 * The nav links themselves are plain anchors — a navigation that requires
 * JavaScript to navigate is a navigation that breaks.
 */
export function Masthead({ path }: MastheadProps) {
  return (
    <>
      <div class="manifest">
        <div class="shell shell--wide manifest__inner">
          <span class="manifest__item manifest__item--strong">
            {SITE.port.code} · {SITE.port.name}
          </span>
          <span class="manifest__item manifest__item--optional">
            {SITE.port.lat} {SITE.port.lon}
          </span>
          <span class="manifest__spacer" />
          <span class="manifest__item manifest__item--optional">
            Desk 09:30–19:00 IST · Mon–Sat
          </span>
          <span class="manifest__item">
            <a href={SITE.phoneHref}>{SITE.phone}</a>
          </span>
        </div>
      </div>

      <header class="masthead">
        <div class="shell shell--wide masthead__inner">
          <a class="wordmark" href="/">
            <span class="wordmark__name">{SITE.name}</span>
            <span class="wordmark__mark">Est. {SITE.founded}</span>
          </a>

          <nav class="nav" aria-label="Primary">
            <ul class="nav__list">
              {PRIMARY_NAV.map((link) => (
                <li>
                  <a
                    class="nav__link"
                    href={link.href}
                    aria-current={isCurrent(path, link.href) ? "page" : undefined}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div class="masthead__actions">
            <QuoteBadge client:idle />
            <MobileNav client:idle links={[...PRIMARY_NAV]} path={path} />
          </div>
        </div>
      </header>
    </>
  );
}

/**
 * A nav link is current for its own page and for anything beneath it, so
 * /divisions stays marked while a buyer is three levels into the catalogue.
 */
function isCurrent(path: string, href: string): boolean {
  if (href === "/") return path === "/";
  return path === href || path.startsWith(href + "/");
}

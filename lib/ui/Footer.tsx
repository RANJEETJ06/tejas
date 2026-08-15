import { DIVISIONS } from "../catalog/index.ts";
import { PRIMARY_NAV, SITE } from "../site.ts";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer class="footer">
      <div class="shell shell--wide">
        <div class="footer__grid">
          <div class="footer__brand">
            <span class="wordmark">
              <span class="wordmark__name">{SITE.name}</span>
            </span>
            <p class="footer__blurb">
              {SITE.description} Every enquiry is answered by a named person on the trade desk,
              normally within {SITE.responseTime}.
            </p>
          </div>

          <div>
            <h2 class="footer__heading">Divisions</h2>
            <ul class="footer__list">
              {DIVISIONS.map((division) => (
                <li>
                  <a href={`/divisions/${division.slug}`}>{division.name}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 class="footer__heading">Company</h2>
            <ul class="footer__list">
              {PRIMARY_NAV.map((link) => (
                <li>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
              <li>
                <a href="/quote">Request a quote</a>
              </li>
            </ul>
          </div>

          <div>
            <h2 class="footer__heading">Trade desk</h2>
            <ul class="footer__list">
              <li>
                {SITE.address.line1}
                <br />
                {SITE.address.line2}
                <br />
                {SITE.address.city} {SITE.address.postalCode}
                <br />
                {SITE.address.country}
              </li>
              <li>
                <a href={SITE.phoneHref}>{SITE.phone}</a>
              </li>
              <li>
                <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              </li>
            </ul>
          </div>
        </div>

        <div class="footer__bottom">
          <span>
            © {year} {SITE.legalName}
          </span>
          <span class="footer__bottom-spacer" />
          <span>Quote-only · no public pricing</span>
          <span>
            {SITE.port.code} · {SITE.port.lat} {SITE.port.lon}
          </span>
        </div>
      </div>
    </footer>
  );
}

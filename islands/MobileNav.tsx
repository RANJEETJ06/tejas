import { computed, signal } from "stoneware/signals";

export interface MobileNavProps {
  links: { label: string; href: string }[];
  path: string;
}

/**
 * The narrow-viewport navigation drawer.
 *
 * Per-instance state would be pointless here — there is one masthead — but the
 * signal is still created inside the function so a second instance on a page
 * would not share an open state with the first.
 */
export default function MobileNav({ links, path }: MobileNavProps) {
  const open = signal(false);

  const expanded = computed(() => String(open.value));
  const label = computed(() => (open.value ? "Close" : "Menu"));
  // A boolean attribute: `true` writes `hidden`, `false` removes it. Both the
  // server renderer and the client agree on that, so the drawer is closed in
  // the delivered HTML and stays closed until the toggle is pressed.
  const hidden = computed(() => !open.value);

  return (
    <div class="mobile-nav">
      <button
        type="button"
        class="nav-toggle"
        aria-expanded={expanded}
        aria-controls="mobile-drawer"
        onClick={() => (open.value = !open.value)}
      >
        {label}
      </button>

      <nav class="drawer" id="mobile-drawer" aria-label="Primary" hidden={hidden}>
        <ul class="drawer__list">
          {links.map((link) => (
            <li>
              <a
                class="drawer__link"
                href={link.href}
                aria-current={path === link.href ? "page" : undefined}
              >
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <a class="drawer__link" href="/quote">
              Request a quote
            </a>
          </li>
        </ul>
      </nav>
    </div>
  );
}

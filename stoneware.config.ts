import { defineConfig } from "stoneware";

export default defineConfig({
  port: 3000,

  // Uncomment behind a proxy that terminates TLS (Render, Railway, Fly, nginx)
  // so request URLs report https://. "proto" trusts only the scheme, which is
  // safe anywhere; true also trusts the forwarded host, so use it only when
  // something you control sets that header.
  // trustProxy: "proto",

  // The framework's default Content-Security-Policy applies as-is. This site
  // needs no exception to it: there are no third-party scripts, no external
  // fonts, no remote images, and no inline styles anywhere in the output.
  //
  // If that ever changes, use the object form (added in 0.1.7) rather than
  // retyping the policy as a string. Each list is *added to* the default, so
  // `object-src 'none'`, `base-uri 'self'` and `frame-ancestors 'none'` survive
  // untouched — which is exactly what a hand-retyped policy tends to lose:
  //
  // csp: {
  //   scriptSrc: ["https://plausible.io"],
  //   connectSrc: ["https://plausible.io"],
  // },
  //
  // Naming a directive the default has no entry for (frame-src, worker-src)
  // creates it seeded with 'self'. Sources containing a semicolon, comma or
  // whitespace are rejected at config load rather than silently truncating the
  // policy.

  // The CSRF secret comes from STONEWARE_CSRF_SECRET in .env — keep it out of
  // this file so it is never committed.
});

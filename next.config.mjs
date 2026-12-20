// Never framed (clickjacking), no plugins, forms and <base> locked to this site, HTTPS only for a year, and the sign-in pages and
// both private APIs are never cached by the browser or a proxy. (A full script-src policy needs per-request nonces; that is the
// one thing still open on this list.)
const security = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "geolocation=(self), camera=(), microphone=()" },
];

/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: true,
  // The site only shows plain images (worker photos, logos), so the built-in image optimizer endpoint (/_next/image) is switched off.
  // Several known Next.js 14 vulnerabilities (including remote code execution and cache poisoning) live in that endpoint.
  images: { unoptimized: true },
  poweredByHeader: false,
  // Production builds strip every console.* call from our own code, so visitors' consoles stay empty.
  compiler: process.env.NODE_ENV === "production" ? { removeConsole: true } : {},
  // Native/WASM image renderer used for share cards: keep it out of the bundle.
  // NEXT_DIST_DIR lets a production build run without touching the dev server's .next folder.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  experimental: {
    serverComponentsExternalPackages: ["@resvg/resvg-js", "satori"],
    // Share-card images read these files at run time; make sure the host bundles them.
    outputFileTracingIncludes: { "/**": ["./node_modules/@fontsource/jost/files/jost-latin-400-normal.woff", "./node_modules/@fontsource/jost/files/jost-latin-700-normal.woff", "./public/brand/logo.png", "./data/areas.json"] },
  },
  async redirects() {
    return [
      // Area pages are gone (where a pro is based is private): old links land on the service page.
      { source: "/services/:category/:area", destination: "/services/:category", statusCode: 301 },
      { source: "/become-a-pro", destination: "/become-a-professional", statusCode: 301 },
      { source: "/pros/:slug", destination: "/professionals/:slug", statusCode: 301 },
      { source: "/legal/pro-agreement", destination: "/legal/professional-agreement", statusCode: 301 },
      { source: "/terms", destination: "/legal/terms", statusCode: 301 },
      { source: "/privacy", destination: "/legal/privacy", statusCode: 301 },
      { source: "/legal/accessibility", destination: "/accessibility", statusCode: 301 },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: security },
      // The admin area must never be framed or cached.
      { source: "/admin/:path*", headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }] },
      { source: "/login", headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }] },
      { source: "/api/auth/:path*", headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }] },
      { source: "/api/pro/:path*", headers: [{ key: "Cache-Control", value: "no-store, max-age=0" }] },
    ];
  },
};

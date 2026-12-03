/**
 * The public address of the site, used to build every absolute link (share previews, sitemap, search-engine data).
 * Order: SITE_URL when set (use this for the real domain), then the address Vercel gives the project (so previews work on a Vercel
 * deployment with nothing to configure), then localhost for development. SITE_URL is a server-only setting on purpose: variables that start
 * with NEXT_PUBLIC_ are copied into the scripts every visitor downloads, and this one is only needed on the server.
 * (NEXT_PUBLIC_SITE_URL is still read if it is already set, so nothing breaks.)
 * Link previews (WhatsApp, Facebook, X) are fetched by those apps from the internet, so a localhost address means no picture.
 */
const clean = (u: string) => u.replace(/\/$/, "");
const fromVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;

export const SITE_URL = clean(
  process.env.SITE_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? (fromVercel ? `https://${fromVercel}` : "http://localhost:3000"),
);

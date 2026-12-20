import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/schema";

// Public pages are open to every crawler. The admin area, sign-in, the pro portal, the rating links and the APIs are kept out.
// (Real protection is the sign-in, not this file.) The sitemap lists every public page.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/login", "/pro/", "/rate/", "/api/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}

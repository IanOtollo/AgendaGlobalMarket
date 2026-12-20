import type { MetadataRoute } from "next";
import { tradesOf } from "@/lib/trades";
import { DIVISIONS } from "@/content/divisions";
import { abs } from "@/lib/schema";
import { getPublicPros, getPublicSettings } from "@/server/public";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pros = await getPublicPros();
  const CATEGORY_LIST = tradesOf(await getPublicSettings());
  const fixed = ["/", "/services", "/request-a-quote", "/corporate", "/how-it-works", "/trust-and-safety", "/become-a-professional", "/about", "/contact", "/help", "/accessibility",
    "/legal/terms", "/legal/privacy", "/legal/cookies", "/legal/professional-agreement", "/legal/cancellation-refunds", "/legal/acceptable-use"];
  // Priorities say what matters most: home, then the quote page and the services, then company pages, then legal.
  const priority = (p: string) => (p === "/" ? 1 : p === "/request-a-quote" || p === "/services" ? 0.9 : p.startsWith("/legal") || p === "/accessibility" ? 0.3 : 0.6);
  const urls: MetadataRoute.Sitemap = fixed.map((p) => ({ url: abs(p), lastModified: now, changeFrequency: p.startsWith("/legal") ? "yearly" : "monthly", priority: priority(p) }));
  for (const d of DIVISIONS) urls.push({ url: abs(`/divisions/${d.slug}`), lastModified: now, changeFrequency: "monthly", priority: 0.9 });
  for (const c of CATEGORY_LIST) {
    urls.push({ url: abs(`/services/${c.slug}`), lastModified: now, changeFrequency: "daily", priority: 0.9 });
  }
  for (const p of pros) urls.push({ url: abs(`/professionals/${p.slug}`), lastModified: now, changeFrequency: "weekly", priority: 0.7 });
  return urls;
}

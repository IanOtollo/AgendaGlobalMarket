import { BRAND } from "./config";
import { slugify } from "./slug";
import { SITE_URL } from "./site-url";
import type { PublicPro } from "./types";

export { SITE_URL };
export const abs = (path: string) => `${SITE_URL}${path}`;

/** Renders one JSON-LD block. `<` is escaped so content can never close the script tag. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/** The business as search engines see it: a local business serving Nairobi, with both office lines and the service catalogue. No address is claimed (none has been given). */
export const organizationLd = (phone?: string, services: { name: string; blurb: string }[] = []) => ({
  "@context": "https://schema.org", "@type": ["Organization", "LocalBusiness"], "@id": `${SITE_URL}/#organization`,
  name: BRAND.name, url: SITE_URL, logo: abs("/brand/logo.png"), image: abs("/brand/logo.png"), email: BRAND.email, slogan: BRAND.tagline,
  description: "Property care management in Nairobi: verified and registered professionals, coordinated by one accountable office.",
  ...(phone ? { telephone: phone } : {}),
  contactPoint: BRAND.phones.map((p) => ({ "@type": "ContactPoint", telephone: p.number, contactType: "customer service", areaServed: "KE", availableLanguage: ["en", "sw"] })),
  areaServed: [{ "@type": "City", name: "Nairobi" }, { "@type": "Country", name: "Kenya" }],
  ...(services.length ? { hasOfferCatalog: { "@type": "OfferCatalog", name: "Property care services", itemListElement: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.name, description: s.blurb, url: abs(`/services/${slugify(s.name)}`) } })) } } : {}),
});

/** One service page: the service, who provides it and where. */
export const serviceLd = (name: string, description: string, path: string) => ({
  "@context": "https://schema.org", "@type": "Service", name, serviceType: name, description, url: abs(path),
  provider: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: BRAND.name },
  areaServed: { "@type": "City", name: "Nairobi" },
});

export const websiteLd = () => ({
  "@context": "https://schema.org", "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: BRAND.name, url: SITE_URL, inLanguage: "en-KE", publisher: { "@id": `${SITE_URL}/#organization` },
  potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/services?q={search_term_string}` }, "query-input": "required name=search_term_string" },
});

export const breadcrumbLd = (items: { label: string; href?: string }[]) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.label, ...(it.href ? { item: abs(it.href) } : {}) })),
});

export const faqLd = (items: { q: string; a: string }[]) => ({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
});

/** A professional is described as a Service with a Person provider: schema.org allows AggregateRating and Offer on Service (not on Person). */
export const proLd = (p: PublicPro) => ({
  "@context": "https://schema.org", "@type": "Service", name: `${p.category} by ${p.name}`, serviceType: p.category,
  url: abs(`/professionals/${p.slug}`),
  provider: { "@type": "Person", name: p.name, jobTitle: p.category, ...(p.bio ? { description: p.bio } : {}) },
  ...(p.rating.count > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: Number(p.rating.avg.toFixed(1)), reviewCount: p.rating.count, bestRating: 5, worstRating: 1 } } : {}),
});

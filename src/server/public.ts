import { getPublicDb, type PublicSource } from "./db";
import { AREA_BY_NAME } from "@/lib/areas";
import { ratingOf } from "@/lib/rating";
import { slugify } from "@/lib/slug";
import { VETTING_CHECKS, isListed } from "@/lib/team";
import { tradesOf } from "@/lib/trades";
import type { PublicPro, PublicSettings } from "@/lib/types";

// The ONLY data the public website receives. Every field is copied by name; nothing is spread, so a new
// private field added to the model can never leak by accident.
export async function getPublicPros(): Promise<PublicPro[]> {
  return publicProsOf(await getPublicDb());
}

export function publicProsOf(db: PublicSource): PublicPro[] {
  // Listed = working, switched on AND verified by the office. Nobody unverified is ever advertised.
  return db.providers.filter(isListed).map((p) => {
    const area = AREA_BY_NAME[p.area];
    const pro: PublicPro = {
      ref: p.id,
      slug: p.slug || slugify(p.name),
      name: p.name,
      category: p.category,
      area: p.area,
      areaSlug: area?.slug ?? slugify(p.area),
      // The admin's pin, rounded to 2 decimals (about 1.1 km), so a home address can never be read off the map.
      lat: p.pin ? Math.round(p.pin.lat * 100) / 100 : area?.lat ?? p.lat,
      lng: p.pin ? Math.round(p.pin.lng * 100) / 100 : area?.lng ?? p.lng,
      years: p.years,
      // What the office confirmed, in the office's own fixed wording (anything else is dropped).
      verified: { ...(p.verification?.on ? { on: p.verification.on } : {}), checks: VETTING_CHECKS.filter((c) => p.verification?.checks?.includes(c)) },
      qualifications: [...p.qualifications],
      rating: { ...ratingOf(db.ratings, p.id), dist: [1, 2, 3, 4, 5].map((n) => db.ratings.filter((r) => r.providerId === p.id && r.stars === n).length) },
      // Review text and month only: never the customer, the job or the date of the visit.
      reviews: db.ratings.filter((r) => r.providerId === p.id && r.comment.trim()).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 20)
        .map((r) => ({ stars: r.stars, comment: r.comment.trim(), month: r.createdAt.slice(0, 7) })),
    };
    if (p.bio?.trim()) pro.bio = p.bio.trim();
    if (p.photo) pro.photo = p.photo;
    if (p.gallery?.length) pro.gallery = [...p.gallery];
    if (typeof p.fromPrice === "number") pro.fromPrice = p.fromPrice;
    if (p.availability) pro.availability = p.availability;
    if (typeof p.serviceRadiusKm === "number") pro.serviceRadiusKm = p.serviceRadiusKm;
    return pro;
  });
}

// The admin line is intentionally public: it is the one number customers are meant to call.
export async function getPublicSettings(): Promise<PublicSettings> {
  return publicSettingsOf(await getPublicDb());
}

export function publicSettingsOf(db: PublicSource): PublicSettings {
  const { businessName, adminPhone } = db.settings;
  return { businessName, adminPhone, trades: tradesOf(db.settings).map(({ slug: _slug, ...t }) => t), areas: db.settings.extraAreas ?? [] };
}

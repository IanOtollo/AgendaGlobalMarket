import { applyChanges, getDb } from "./db";
import { isWorking } from "@/lib/team";
import { LANGUAGES } from "@/lib/languages";
import type { Provider } from "@/lib/types";

// A pro's own profile: what they can see about themselves (rating, reviews, stats) and the short list of things they may change.
// Everything is copied field by field. Name, trade, years, qualifications, area, prices and the listing switch stay with the office.

export type ProProfile = {
  name: string; category: string; slug: string; photo?: string; bio: string; years: number; area: string; languages: string[]; qualifications: string[];
  availability?: "today" | "week" | "booked"; serviceRadiusKm?: number; fromPrice?: number; phone: string; email: string; joinedOn?: string; listed: boolean;
  rating: { avg: number; count: number; dist: number[] }; reviews: { stars: number; comment: string; month: string; job: string }[];
  stats: { completed: number; active: number };
};

async function load(pid: string) {
  const db = await getDb();
  const me = db.providers.find((p) => p.id === pid);
  return me && isWorking(me) && me.loginId ? { db, me } : null;
}
const clean = (s: unknown, max: number) => (typeof s === "string" ? s.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max) : "");

export async function proProfile(pid: string): Promise<ProProfile | null> {
  const ctx = await load(pid);
  if (!ctx) return null;
  const { db, me } = ctx;
  const mine = db.ratings.filter((r) => r.providerId === pid);
  const jobs = db.workOrders.filter((w) => w.providerId === pid);
  return {
    name: me.name, category: me.category, slug: me.slug || me.id, photo: me.photo, bio: me.bio ?? "", years: me.years, area: me.area,
    languages: me.languages ?? [], qualifications: [...me.qualifications], availability: me.availability, serviceRadiusKm: me.serviceRadiusKm, fromPrice: me.fromPrice,
    phone: me.phone, email: me.email ?? "", joinedOn: me.joinedOn, listed: me.active,
    rating: { count: mine.length, avg: mine.length ? mine.reduce((s, r) => s + r.stars, 0) / mine.length : 0, dist: [1, 2, 3, 4, 5].map((n) => mine.filter((r) => r.stars === n).length) },
    // Stars, comment, month and the job title. Never the customer, the date of the visit or the amount.
    reviews: mine.filter((r) => r.comment.trim()).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 30)
      .map((r) => ({ stars: r.stars, comment: r.comment.trim(), month: r.createdAt.slice(0, 7), job: jobs.find((w) => w.id === r.workOrderId)?.title ?? "" })),
    stats: { completed: jobs.filter((w) => w.status === "completed").length, active: jobs.filter((w) => w.status === "scheduled" || w.status === "in_progress").length },
  };
}

export async function proEditProfile(pid: string, body: Record<string, unknown>): Promise<ProProfile | { error: string; status: number }> {
  const ctx = await load(pid);
  if (!ctx) return { error: "Unauthorized", status: 401 };
  const next: Provider = { ...ctx.me };
  if (body.bio !== undefined) next.bio = clean(body.bio, 600);
  if (body.languages !== undefined) {
    const l = body.languages;
    if (!Array.isArray(l) || l.length > 8 || l.some((x) => !(LANGUAGES as readonly string[]).includes(x as string))) return { error: "Pick languages from the list", status: 400 };
    next.languages = [...new Set(l as string[])];
  }
  if (body.availability !== undefined) {
    if (!["today", "week", "booked"].includes(body.availability as string)) return { error: "Invalid availability", status: 400 };
    next.availability = body.availability as Provider["availability"];
  }
  if (body.serviceRadiusKm !== undefined) {
    const r = body.serviceRadiusKm;
    if (typeof r !== "number" || !Number.isFinite(r) || r < 1 || r > 100) return { error: "Service radius must be 1 to 100 km", status: 400 };
    next.serviceRadiusKm = Math.round(r);
  }
  if (body.phone !== undefined) {
    const p = clean(body.phone, 30);
    if (p.replace(/\D/g, "").length < 9) return { error: "Enter a valid phone number", status: 400 };
    next.phone = p;
  }
  if (body.email !== undefined) {
    const e = clean(body.email, 120);
    if (e && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return { error: "Enter a valid email address", status: 400 };
    next.email = e || undefined;
  }
  if (body.photo !== undefined) {
    // Only a photo this site stored itself (from /api/pro/photo), never an outside address.
    if (typeof body.photo !== "string" || !/^\/api\/photo\/[A-Za-z0-9]{1,64}(\.(jpg|png|webp))?$/.test(body.photo)) return { error: "Invalid photo", status: 400 };
    next.photo = body.photo;
  }
  await applyChanges({ upserts: [{ coll: "providers", rid: pid, data: next as unknown as Record<string, unknown> }] }, `pro:${pid}`);
  return (await proProfile(pid))!;
}

import { NextResponse } from "next/server";
import { addPublicRequest, type PublicRequestInput } from "@/server/db";
import { storeImageFile } from "@/server/photo";
import { allow, clientIp, sameOrigin } from "@/server/ratelimit";
import { hit } from "@/server/guard";
import type { RequestKind } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const headers = { "Cache-Control": "no-store" };
const fail = (error: string, status: number) => NextResponse.json({ error }, { status, headers });
const line = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "");
const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, max) : "");

const KINDS: RequestKind[] = ["quote", "booking", "corporate", "application"];
const MAX_PHOTOS = 3;
const MAX_PHOTO = 1.5 * 1024 * 1024; // the form shrinks photos before sending, so real ones are far smaller; Vercel also caps a request at about 4.5 MB
const MAX_TOTAL = 4 * 1024 * 1024;

/**
 * Public. Quote requests, appointment bookings, corporate enquiries and "join us" applications. It can only add one new request
 * for the office (never read or change anything) and returns just "ok". Same guards as the contact form: same-origin, honeypot,
 * time trap, database-backed rate limits, a cap on waiting requests; photos are checked by their real file type.
 */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Forbidden", 403);
  const ip = clientIp(req);
  if (!allow(`request:${ip}`, 6, 10 * 60_000) || !(await hit("request-ip", ip, 6, 10 * 60_000)) || !(await hit("request-day", ip, 20, 24 * 60 * 60_000)) || !(await hit("request-all", "site", 150, 60 * 60_000)))
    return fail("Too many requests. Please try again in a few minutes.", 429);
  if (Number(req.headers.get("content-length") ?? 0) > MAX_TOTAL + 64_000) return fail("That is too large. Try fewer or smaller photos.", 413);

  let form: FormData;
  try { form = await req.formData(); } catch { return fail("Invalid request", 400); }
  const raw = form.get("data");
  if (typeof raw !== "string" || raw.length > 8_000) return fail("Invalid request", 400);
  let b: Record<string, unknown>;
  try { b = JSON.parse(raw) as Record<string, unknown>; } catch { return fail("Invalid request", 400); }
  if (typeof b !== "object" || b === null) return fail("Invalid request", 400);

  if (line(b.company, 50)) return NextResponse.json({ ok: true }, { headers }); // honeypot: pretend it worked
  const opened = typeof b.openedAt === "number" ? b.openedAt : 0;
  if (!(opened > 0) || Date.now() - opened < 4000 || Date.now() - opened > 6 * 3600_000) return NextResponse.json({ ok: true }, { headers }); // time trap

  const kind = KINDS.find((k) => k === b.kind);
  if (!kind) return fail("Invalid request", 400);
  const name = line(b.name, 80);
  const contact = line(b.contact, 120);
  const isEmail = contact.includes("@");
  const phone = isEmail ? "" : contact;
  const email = isEmail ? contact : line(b.email, 120);
  if (!name) return fail("Please add your name.", 400);
  if (!contact) return fail("Please add a phone number or email the office can reach you on.", 400);
  const digitsOnly = phone.replace(/\D/g, "");
  if (!isEmail && (!/^[0-9+()\-\s.]+$/.test(phone) || digitsOnly.length < 7 || digitsOnly.length > 15)) return fail("Please add a phone number or email the office can reach you on.", 400);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail("That email address does not look right.", 400);

  const input: PublicRequestInput = {
    kind, name, phone, ...(email ? { email } : {}),
    category: line(b.service, 80), address: line(b.area, 120), description: text(b.message, 1500),
  };

  if (kind === "quote" || kind === "booking") {
    if (!input.category) return fail("Please choose a service.", 400);
    if (!input.address) return fail("Please tell us where the job is.", 400);
    if (!input.description) return fail("Please describe the job.", 400);
    const date = line(b.preferredDate, 10), time = line(b.preferredTime, 5);
    if (date) {
      const d = new Date(`${date}T12:00:00Z`);
      const todayStr = new Date().toISOString().slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(d.getTime()) || date < todayStr || d.getTime() - Date.now() > 366 * 86400_000) return fail("Please choose a date from today onwards.", 400);
      input.preferredDate = date;
    }
    if (time) { if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return fail("That time does not look right.", 400); input.preferredTime = time; }
    if (kind === "booking" && !input.preferredDate) return fail("Please choose the day you would like us to visit.", 400);

    const files = form.getAll("photo").filter((f): f is File => f instanceof File && f.size > 0);
    if (files.length > MAX_PHOTOS) return fail(`You can attach up to ${MAX_PHOTOS} photos.`, 400);
    if (files.reduce((n, f) => n + f.size, 0) > MAX_TOTAL) return fail("Those photos are too large. Try fewer or smaller ones.", 413);
    if (files.length && !(await hit("request-photos", ip, 10, 60 * 60_000))) return fail("Too many photo uploads. Please try again later.", 429);
    const urls: string[] = [];
    for (const f of files) {
      const out = await storeImageFile(f, MAX_PHOTO);
      if ("error" in out) return fail(out.error, out.status);
      urls.push(out.url);
    }
    if (urls.length) input.photos = urls;
  } else if (kind === "corporate") {
    input.organisation = line(b.organisation, 120);
    input.propertyType = line(b.propertyType, 60);
    input.sites = line(b.sites, 60);
    if (!input.organisation) return fail("Please add your organisation's name.", 400);
    if (!input.description) return fail("Please tell us what you need.", 400);
  } else {
    // application: a tradesperson asking to join
    input.category = line(b.service, 80);
    const years = Number(b.years);
    if (!input.category) return fail("Please choose your trade.", 400);
    if (!Number.isFinite(years) || years < 0 || years > 60) return fail("Please add your years of experience.", 400);
    input.years = Math.round(years);
    input.qualifications = text(b.qualifications, 600);
    if (!input.address) return fail("Please tell us where you are based.", 400);
  }

  const result = await addPublicRequest(input);
  if (result === "unavailable") return fail("We cannot take requests right now. Please call the office.", 503);
  return NextResponse.json({ ok: true }, { headers });
}

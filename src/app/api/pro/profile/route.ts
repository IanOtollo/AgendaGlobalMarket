import { NextResponse } from "next/server";
import { getPro, unauthorized } from "@/server/auth";
import { proEditProfile, proProfile } from "@/server/pro-profile";
import { allow, clientIp, sameOrigin } from "@/server/ratelimit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const noStore = { "Cache-Control": "no-store" };
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status, headers: noStore });

export async function GET() {
  const pro = await getPro();
  const p = pro ? await proProfile(pro.pid) : null;
  return p ? NextResponse.json(p, { headers: noStore }) : unauthorized();
}

export async function PATCH(req: Request) {
  const pro = await getPro();
  if (!pro) return unauthorized();
  if (!sameOrigin(req)) return bad("Forbidden", 403);
  if (!allow(`pro-profile:${pro.pid}:${clientIp(req)}`, 60, 60_000)) return bad("Too many requests. Slow down.", 429);
  const text = await req.text();
  if (text.length > 20_000) return bad("Payload too large", 413);
  let body: Record<string, unknown>;
  try { body = JSON.parse(text); } catch { return bad("Invalid JSON"); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return bad("Invalid request");
  const out = await proEditProfile(pro.pid, body);
  return "error" in out ? bad(out.error, out.status) : NextResponse.json(out, { headers: noStore });
}

import { NextResponse } from "next/server";
import { getPro, unauthorized } from "@/server/auth";
import { proEditProfile } from "@/server/pro-profile";
import { storePhoto } from "@/server/photo";
import { allow, clientIp, sameOrigin } from "@/server/ratelimit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const noStore = { "Cache-Control": "no-store" };

// A pro changes their own profile picture. Same checks as the admin upload (real JPG, PNG or WebP, 2 MB), then it is set on their own record only.
export async function POST(req: Request) {
  const pro = await getPro();
  if (!pro) return unauthorized();
  if (!sameOrigin(req)) return NextResponse.json({ error: "Forbidden" }, { status: 403, headers: noStore });
  if (!allow(`pro-photo:${pro.pid}:${clientIp(req)}`, 10, 10 * 60_000)) return NextResponse.json({ error: "Too many uploads. Try again later." }, { status: 429, headers: noStore });
  const stored = await storePhoto(req);
  if ("error" in stored) return NextResponse.json({ error: stored.error }, { status: stored.status, headers: noStore });
  const out = await proEditProfile(pro.pid, { photo: stored.url });
  return "error" in out ? NextResponse.json({ error: out.error }, { status: out.status, headers: noStore }) : NextResponse.json(out, { headers: noStore });
}

import { NextResponse } from "next/server";
import { getPro, unauthorized } from "@/server/auth";
import { proAct, type ProAction } from "@/server/pro";
import { allow, clientIp, sameOrigin } from "@/server/ratelimit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const noStore = { "Cache-Control": "no-store" };
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status, headers: noStore });

// The only write a pro can make: one action on one of their own jobs. The action list is fixed in src/server/pro.ts.
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const pro = await getPro();
  if (!pro) return unauthorized();
  if (!sameOrigin(req)) return bad("Forbidden", 403);
  if (!allow(`pro:${pro.pid}:${clientIp(req)}`, 120, 60_000)) return bad("Too many requests. Slow down.", 429);
  const text = await req.text();
  if (text.length > 50_000) return bad("Payload too large", 413);
  let body: ProAction;
  try { body = JSON.parse(text); } catch { return bad("Invalid JSON"); }
  if (!body || typeof body !== "object" || typeof (body as { action?: unknown }).action !== "string") return bad("Invalid request");
  const out = await proAct(pro.pid, params.id, body);
  if ("error" in out) return bad(out.error, out.status);
  return NextResponse.json(out, { headers: noStore });
}

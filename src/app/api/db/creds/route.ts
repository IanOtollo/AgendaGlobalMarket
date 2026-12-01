import { NextResponse } from "next/server";
import { applyChanges, getDb } from "@/server/db";
import { getAdmin, unauthorized } from "@/server/auth";
import { hashPassword } from "@/server/password";
import { setCred } from "@/server/creds";
import { normalizeLoginId, validLoginId } from "@/lib/login-id";
import { sameOrigin } from "@/server/ratelimit";
import { passwordProblem } from "@/lib/password-policy";

// Every sign-in older than this moment is dead. Rounded down to the second to match the session's issue time.
const now = () => new Date(Math.floor(Date.now() / 1000) * 1000).toISOString();

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const noStore = { "Cache-Control": "no-store" };
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status, headers: noStore });

// Admin only: give a pro a sign-in (or reset their password), or switch it off. The password is hashed here and the hash
// is stored apart from the records the browser receives. Nothing secret is ever returned.
export async function POST(req: Request) {
  if (!(await getAdmin())) return unauthorized();
  if (!sameOrigin(req)) return bad("Forbidden", 403);
  let body: { providerId?: unknown; loginId?: unknown; password?: unknown; disable?: unknown };
  try { body = await req.json(); } catch { return bad("Invalid JSON"); }
  if (typeof body.providerId !== "string") return bad("Invalid request");
  const db = await getDb();
  const pro = db.providers.find((p) => p.id === body.providerId);
  if (!pro) return bad("Worker not found", 404);

  if (body.disable === true) {
    await setCred(pro.id, "");
    await applyChanges({ upserts: [{ coll: "providers", rid: pro.id, data: { ...pro, loginId: undefined, sessionsValidFrom: now() } as unknown as Record<string, unknown> }] }, "admin");
    return NextResponse.json({ ok: true }, { headers: noStore });
  }
  const loginId = typeof body.loginId === "string" ? body.loginId.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!validLoginId(loginId)) return bad("Enter a valid email address or phone number for the sign-in name.");
  const problem = passwordProblem(password, loginId);
  if (problem) return bad(problem);
  const id = normalizeLoginId(loginId);
  if (db.providers.some((p) => p.id !== pro.id && p.loginId && normalizeLoginId(p.loginId) === id)) return bad("Another worker already uses that sign-in name.", 409);
  await setCred(pro.id, hashPassword(password));
  await applyChanges({ upserts: [{ coll: "providers", rid: pro.id, data: { ...pro, loginId, sessionsValidFrom: now() } as unknown as Record<string, unknown> }] }, "admin");
  return NextResponse.json({ ok: true }, { headers: noStore });
}

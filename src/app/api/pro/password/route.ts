import { NextResponse } from "next/server";
import { getPro, unauthorized } from "@/server/auth";
import { applyChanges, getDb } from "@/server/db";
import { getCred, setCred } from "@/server/creds";
import { hashPassword, verifyPassword } from "@/server/password";
import { clientIp, sameOrigin } from "@/server/ratelimit";
import { loginFailed, loginLockedFor } from "@/server/guard";
import { createSession, getSessionSecret, sessionCookie } from "@/lib/session";
import { passwordProblem } from "@/lib/password-policy";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const noStore = { "Cache-Control": "no-store" };
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status, headers: noStore });

// A pro changes their own password. It needs the current one (so a borrowed phone cannot lock the owner out), it shares the
// sign-in lockout (so the current password cannot be guessed here either), and it signs out every other device: this one gets a fresh session.
export async function POST(req: Request) {
  const pro = await getPro();
  if (!pro) return unauthorized();
  if (!sameOrigin(req)) return bad("Forbidden", 403);
  const wait = await loginLockedFor(clientIp(req), `pw:${pro.pid}`);
  if (wait > 0) return NextResponse.json({ error: "Too many attempts. Try again in a few minutes." }, { status: 429, headers: { ...noStore, "Retry-After": String(wait) } });
  let body: { current?: unknown; next?: unknown };
  try { body = await req.json(); } catch { return bad("Invalid JSON"); }
  const current = typeof body.current === "string" ? body.current : "", next = typeof body.next === "string" ? body.next : "";
  const me = (await getDb()).providers.find((p) => p.id === pro.pid);
  if (!me) return unauthorized();
  if (!verifyPassword(current, (await getCred(pro.pid)) || "")) { await loginFailed(clientIp(req), `pw:${pro.pid}`); return bad("Your current password is not correct.", 403); }
  const problem = passwordProblem(next, me.loginId ?? "");
  if (problem) return bad(problem);
  if (next === current) return bad("Choose a password different from your current one.");
  await setCred(pro.pid, hashPassword(next));
  const from = new Date(Math.floor(Date.now() / 1000) * 1000).toISOString();
  await applyChanges({ upserts: [{ coll: "providers", rid: pro.pid, data: { ...me, sessionsValidFrom: from } as unknown as Record<string, unknown> }] }, `pro:${pro.pid}`);
  const res = NextResponse.json({ ok: true }, { headers: noStore });
  res.cookies.set(sessionCookie(await createSession(`pro:${pro.pid}`, (await getSessionSecret()) as string, { role: "pro", pid: pro.pid, slug: pro.slug })));
  return res;
}

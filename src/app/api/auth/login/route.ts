import { NextResponse } from "next/server";
import { createSession, getSessionSecret, sessionCookie } from "@/lib/session";
import { normalizeLoginId } from "@/lib/login-id";
import { isWorking } from "@/lib/team";
import { safeEqual, verifyPassword } from "@/server/password";
import { clientIp, sameOrigin } from "@/server/ratelimit";
import { getDb } from "@/server/db";
import { getCred } from "@/server/creds";
import { adminEmail, adminHash } from "@/server/admin-cred";
import { loginFailed, loginLockedFor, loginSucceeded } from "@/server/guard";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const fail = (error: string, status: number, headers?: HeadersInit) =>
  NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store", ...headers } });
// One message for every kind of failure (unknown name, wrong password, switched-off or resigned pro), so nothing reveals which accounts exist.
const WRONG = "Incorrect email, phone or password.";
// Checked when no account matches, so a wrong name takes as long as a wrong password.
const DUMMY = "scrypt:00000000000000000000000000000000:" + "0".repeat(128);

async function withSession(role: "admin" | "pro", sub: string, secret: string, extra?: { role: "pro"; pid: string; slug: string }) {
  const res = NextResponse.json({ ok: true, role }, { headers: { "Cache-Control": "no-store" } });
  res.cookies.set(sessionCookie(await createSession(sub, secret, extra)));
  return res;
}

// One sign-in form for both roles (/login, and /admin sends signed-out visitors here). A name that belongs to a pro signs them
// into the pro portal; otherwise it is the admin's email. The same checks run for both.
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Forbidden", 403);
  const secret = await getSessionSecret();
  const text = await req.text();
  if (text.length > 2_000) return fail("Invalid request", 400);
  let body: { email?: unknown; password?: unknown };
  try { body = JSON.parse(text); } catch { return fail("Invalid request", 400); }
  const raw = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const sessionsReady = !!secret && secret.length >= 32;
  const ip = clientIp(req);
  if (!raw || raw.length > 200 || password.length > 200) return fail(WRONG, 401);

  // First sign-in of the admin: the email alone is enough. If no password has been chosen yet, tell the page to ask for one
  // (it then posts to /api/auth/setup). Once a password exists this answer is never given again.
  if (!password) {
    if (sessionsReady && adminEmail() && safeEqual(raw.toLowerCase(), adminEmail()) && !(await adminHash())) return NextResponse.json({ needsSetup: true }, { headers: { "Cache-Control": "no-store" } });
    return fail(WRONG, 401);
  }

  // Throttle BEFORE any expensive work: a locked address or account is refused outright.
  const wait = await loginLockedFor(ip, raw);
  if (wait > 0) return fail("Too many attempts. Try again in a few minutes.", 429, { "Retry-After": String(wait) });

  // Pro sign-in (also works in open mode, so pros can sign in while the admin area is still open).
  // A name that belongs to a pro is NEVER treated as an admin attempt, in open mode or not. If the server cannot make sessions
  // (no SESSION_SECRET and no APP_SECRET to derive one from) we say so, instead of letting the request fall through to the open admin.
  const id = normalizeLoginId(raw);
  const pro = id ? (await getDb()).providers.find((p) => p.loginId && normalizeLoginId(p.loginId) === id) : undefined;
  if (pro) {
    if (!sessionsReady) return fail("Sign-in is not set up on this server yet. Please tell the office.", 503);
    const ok = verifyPassword(password, (await getCred(pro.id)) || DUMMY);
    if (!ok || !isWorking(pro)) { await loginFailed(ip, raw); return fail(WRONG, 401); }
    await loginSucceeded(raw);
    return withSession("pro", `pro:${pro.id}`, secret!, { role: "pro", pid: pro.id, slug: pro.slug || pro.id });
  }

  // Admin sign-in.
  const email = adminEmail(), hash = await adminHash();
  if (!sessionsReady || !email) return fail("Sign-in is not configured on this server.", 503);
  // Both checks always run so timing does not reveal which one failed.
  const passwordOk = verifyPassword(password, hash);
  const emailOk = safeEqual(raw.toLowerCase(), email);
  if (!(passwordOk && emailOk)) { await loginFailed(ip, raw); return fail(WRONG, 401); }
  await loginSucceeded(raw);
  return withSession("admin", email, secret!);
}

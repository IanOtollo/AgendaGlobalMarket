import { NextResponse } from "next/server";
import { createSession, getSessionSecret, sessionCookie } from "@/lib/session";
import { passwordProblem } from "@/lib/password-policy";
import { hashPassword, safeEqual } from "@/server/password";
import { clientIp, sameOrigin } from "@/server/ratelimit";
import { adminEmail, adminHash, setAdminHash } from "@/server/admin-cred";
import { loginFailed, loginLockedFor } from "@/server/guard";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const fail = (error: string, status: number, headers?: HeadersInit) =>
  NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store", ...headers } });

// The admin chooses their own password, once. Allowed only while no admin password exists and only for ADMIN_EMAIL; after that this
// endpoint refuses everything (a password can then only be changed by someone already signed in or by the project owner on the server).
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Forbidden", 403);
  const secret = await getSessionSecret();
  const text = await req.text();
  if (text.length > 2_000) return fail("Invalid request", 400);
  let body: { email?: unknown; password?: unknown };
  try { body = JSON.parse(text); } catch { return fail("Invalid request", 400); }
  const raw = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const ip = clientIp(req);
  if (!secret || secret.length < 32) return fail("Sign-in is not set up on this server yet.", 503);

  const wait = await loginLockedFor(ip, raw);
  if (wait > 0) return fail("Too many attempts. Try again in a few minutes.", 429, { "Retry-After": String(wait) });

  const email = adminEmail();
  if (!email || !safeEqual(raw.toLowerCase(), email)) { await loginFailed(ip, raw); return fail("Incorrect email, phone or password.", 401); }
  if (await adminHash()) return fail("A password has already been set. Sign in with it.", 409);
  const problem = passwordProblem(password, email);
  if (problem) return fail(problem, 400);

  await setAdminHash(hashPassword(password));
  const res = NextResponse.json({ ok: true, role: "admin" }, { headers: { "Cache-Control": "no-store" } });
  res.cookies.set(sessionCookie(await createSession(email, secret)));
  return res;
}

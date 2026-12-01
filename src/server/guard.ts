import { createHash } from "node:crypto";
import { anyApi } from "convex/server";
import { allow } from "./ratelimit";
import { convexConfigured, convexHttp } from "./db";

// Brute-force protection for sign-in, in two layers that both must pass:
//   - per network address: 20 failed attempts / 15 minutes
//   - per account (the name typed, hashed): 6 failed attempts / 15 minutes, then that account is locked until the window passes
// Counters live in the database, so every server instance shares them. If the database cannot be reached the check falls back to
// a per-process counter, so sign-in is never left unprotected and never locks everyone out.
const WINDOW = 15 * 60_000;
const IP_LIMIT = 20, ACCOUNT_LIMIT = 6;
const h = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 32);
const keys = (ip: string, id: string) => [{ key: `ip:${h(ip)}`, limit: IP_LIMIT }, { key: `acct:${h(id.trim().toLowerCase())}`, limit: ACCOUNT_LIMIT }];

async function call(key: string, limit: number, op: "check" | "fail" | "clear") {
  return (await convexHttp().mutation(anyApi.db.throttle, { secret: process.env.APP_SECRET as string, key, op, limit, windowMs: WINDOW })) as { blocked: boolean; retryMs: number };
}

/** Is this address or account currently locked? Returns the seconds to wait, or 0. */
export async function loginLockedFor(ip: string, id: string): Promise<number> {
  try {
    if (convexConfigured()) {
      let wait = 0;
      for (const k of keys(ip, id)) { const r = await call(k.key, k.limit, "check"); if (r.blocked) wait = Math.max(wait, Math.ceil(r.retryMs / 1000)); }
      return wait;
    }
  } catch { /* fall through to the in-process counter */ }
  return allow(`login-check:${ip}`, 100, WINDOW) ? 0 : 900;
}

export async function loginFailed(ip: string, id: string): Promise<void> {
  try { if (convexConfigured()) { for (const k of keys(ip, id)) await call(k.key, k.limit, "fail"); return; } } catch { /* fall through */ }
  allow(`login-fail:${ip}:${h(id)}`, ACCOUNT_LIMIT, WINDOW);
}

/** A correct sign-in clears that account's failures (the address counter stays, so one address cannot try many accounts). */
export async function loginSucceeded(id: string): Promise<void> {
  try { if (convexConfigured()) await call(keys("", id)[1].key, ACCOUNT_LIMIT, "clear"); } catch { /* not fatal */ }
}

/**
 * A shared \"at most `max` per window\" limit for the public forms, kept in the database so every server instance counts together
 * (the in-process counter alone lets a bot spread requests across instances). Returns true when the request is allowed.
 */
export async function hit(name: string, who: string, max: number, windowMs: number): Promise<boolean> {
  try {
    if (convexConfigured()) {
      const r = (await convexHttp().mutation(anyApi.db.throttle, { secret: process.env.APP_SECRET as string, key: `${name}:${h(who)}`, op: "fail", limit: max + 1, windowMs })) as { blocked: boolean };
      return !r.blocked;
    }
  } catch { /* fall through to the in-process counter */ }
  return allow(`${name}:${who}`, max, windowMs);
}

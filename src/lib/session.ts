// Signed session cookie (HMAC-SHA256). Uses Web Crypto only, so it works in the Edge middleware and in Node.
const enc = new TextEncoder();
const dec = new TextDecoder();

// In production the cookie carries the __Host- prefix: browsers then refuse it unless it is Secure, host-only and path "/", so a
// sibling subdomain or a plain-http page can never set or overwrite it.
export const COOKIE = process.env.NODE_ENV === "production" ? "__Host-agm_session" : "agm_session";
export const SESSION_MAX_AGE = 60 * 60 * 8; // 8 hours

const b64url = (buf: ArrayBuffer | Uint8Array) => {
  let s = "";
  new Uint8Array(buf).forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const fromB64url = (s: string) => {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};
const hmacKey = (secret: string) =>
  crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);

export type Session = { sub: string; iat: number; role?: "pro"; pid?: string; slug?: string }; // no role = the admin; iat = when it was issued (seconds)

export async function createSession(sub: string, secret: string, extra?: { role: "pro"; pid: string; slug: string }) {
  const payload = b64url(enc.encode(JSON.stringify({ sub, ...extra, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE })));
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(secret), enc.encode(payload));
  return `${payload}.${b64url(sig)}`;
}

export async function verifySession(token: string | undefined, secret: string | undefined): Promise<Session | null> {
  if (!token || !secret || secret.length < 32) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  try {
    const ok = await crypto.subtle.verify("HMAC", await hmacKey(secret), fromB64url(sig), enc.encode(payload));
    if (!ok) return null;
    const p = JSON.parse(dec.decode(fromB64url(payload)));
    if (typeof p.sub !== "string" || typeof p.exp !== "number" || p.exp < Date.now() / 1000) return null;
    const iat = typeof p.iat === "number" ? p.iat : 0; // sessions from before iat existed count as the oldest possible
    return p.role === "pro" && typeof p.pid === "string" ? { sub: p.sub, iat, role: "pro", pid: p.pid, slug: typeof p.slug === "string" ? p.slug : p.pid } : { sub: p.sub, iat };
  } catch {
    return null;
  }
}

/** The one set of cookie attributes for the session: HttpOnly (no script can read it), Secure in production, SameSite=Strict (never sent on a cross-site request). */
export const sessionCookie = (value: string, maxAge = SESSION_MAX_AGE) => ({
  name: COOKIE, value, httpOnly: true, sameSite: "strict" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge,
});

/**
 * The key that signs sessions. SESSION_SECRET when it is set (and at least 32 characters). Otherwise a key derived from APP_SECRET,
 * the server-only secret the site already needs to reach its database: it is as secret as that value, never leaves the server, and
 * means sign-in works without any extra setting. (Set SESSION_SECRET to give sessions a key of their own, and rotate it to sign everyone out.)
 */
export async function getSessionSecret(): Promise<string | undefined> {
  const own = process.env.SESSION_SECRET;
  if (own && own.length >= 32) return own;
  const base = process.env.APP_SECRET;
  if (!base || base.length < 16) return undefined;
  return b64url(await crypto.subtle.digest("SHA-256", enc.encode(`agm-session-key-v1:${base}`)));
}

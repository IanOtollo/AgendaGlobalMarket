import { cookies } from "next/headers";
import { COOKIE, getSessionSecret, verifySession } from "@/lib/session";
import { getDb } from "./db";
import { isWorking } from "@/lib/team";

const session = async () => verifySession(cookies().get(COOKIE)?.value, await getSessionSecret());

// Returns the signed-in admin, or null. A pro's session is never an admin session, even in open mode.
export async function getAdmin() {
  const s = await session();
  if (s?.role === "pro") return null;
  // Temporary open mode (ADMIN_AUTH=open): every visitor who is not a signed-in pro is the admin. Delete the variable to enforce sign-in.
  if (process.env.ADMIN_AUTH === "open") return { sub: "admin" };
  const admin = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  return s && admin && s.sub === admin ? s : null;
}

/**
 * The signed-in pro, or null. Checked against the database on EVERY request, so a session dies immediately when the pro is
 * resigned or let go, their login is switched off, or their password is reset or changed (sessionsValidFrom): a stolen or
 * forgotten session cannot outlive any of those.
 */
export async function getPro(): Promise<{ pid: string; slug: string } | null> {
  const s = await session();
  if (s?.role !== "pro" || !s.pid) return null;
  const me = (await getDb()).providers.find((p) => p.id === s.pid);
  if (!me || !isWorking(me) || !me.loginId) return null;
  if (me.sessionsValidFrom && s.iat * 1000 < Date.parse(me.sessionsValidFrom)) return null;
  return { pid: me.id, slug: me.slug || me.id };
}

export const unauthorized = () => Response.json({ error: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });

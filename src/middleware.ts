import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, getSessionSecret, verifySession } from "@/lib/session";

// First gate. Two areas, two roles, one sign-in page (/login):
//   - /admin (and the admin data API): the admin. A pro who ends up here, for example by signing in through an admin link, is sent
//     straight to their own account (/pro/<their-name>); they never see an /admin address.
//   - /pro/<name> (and the pro API): that pro only. Anyone else is sent to sign in (or, for the admin, back to /admin).
// Route handlers and layouts check the session again (and, for pros, the database on every request), so a mistake here fails closed.
export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const session = await verifySession(req.cookies.get(COOKIE)?.value, await getSessionSecret());
  const isPro = session?.role === "pro";
  const redirect = (to: string, keepNext = false) => {
    const url = req.nextUrl.clone();
    url.pathname = to; url.search = keepNext ? `?next=${encodeURIComponent(pathname + search)}` : "";
    return NextResponse.redirect(url);
  };
  const deny = () => NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });

  // The pro API: pros only.
  if (pathname.startsWith("/api/pro/")) return isPro ? NextResponse.next() : deny();

  // The pro area: pros only.
  if (pathname === "/pro" || pathname.startsWith("/pro/")) {
    if (isPro) return NextResponse.next();
    return session ? redirect("/admin") : redirect("/login", true);
  }

  // The admin area: a pro is sent to their own account; the admin API is closed to them.
  if (isPro) return pathname.startsWith("/api/") ? deny() : redirect(`/pro/${session?.slug ?? ""}`);
  if (process.env.ADMIN_AUTH === "open" || session) return NextResponse.next();
  return pathname.startsWith("/api/") ? deny() : redirect("/login", true);
}

export const config = { matcher: ["/admin/:path*", "/api/db", "/api/db/:path*", "/pro", "/pro/:path*", "/api/pro/:path*"] };

import { NextResponse } from "next/server";
import { sessionCookie } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const res = NextResponse.redirect(new URL("/login", req.url), 303);
  res.cookies.set(sessionCookie("", 0));
  res.headers.set("Cache-Control", "no-store");
  return res;
}

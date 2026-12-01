import { NextResponse } from "next/server";
import { getPro, unauthorized } from "@/server/auth";
import { proView } from "@/server/pro";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// The signed-in pro's own jobs and nothing else.
export async function GET() {
  const pro = await getPro();
  if (!pro) return unauthorized();
  const view = await proView(pro.pid);
  if (!view) return unauthorized();
  return NextResponse.json(view, { headers: { "Cache-Control": "no-store" } });
}

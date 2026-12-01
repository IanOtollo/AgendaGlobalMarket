import { NextResponse } from "next/server";
import { getAdmin, unauthorized } from "@/server/auth";
import { sameOrigin } from "@/server/ratelimit";
import { storePhoto } from "@/server/photo";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const noStore = { "Cache-Control": "no-store" };

// Admin only. Optional worker photo: JPG, PNG or WebP up to 2 MB. Returns the public URL to store on the worker.
export async function POST(req: Request) {
  if (!(await getAdmin())) return unauthorized();
  if (!sameOrigin(req)) return NextResponse.json({ error: "Forbidden" }, { status: 403, headers: noStore });
  const out = await storePhoto(req);
  return "error" in out ? NextResponse.json({ error: out.error }, { status: out.status, headers: noStore }) : NextResponse.json(out, { headers: noStore });
}

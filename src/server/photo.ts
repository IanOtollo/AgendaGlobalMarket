import fs from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { anyApi } from "convex/server";
import { convexConfigured, convexHttp } from "./db";

// One place that stores a profile photo, used by the admin's worker form and by the pro portal, so both get the same checks.
const MAX = 2 * 1024 * 1024;
const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");

/** Detects the real image type from the first bytes, so a renamed file can't slip through. */
function sniff(b: Buffer): "jpg" | "png" | "webp" | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.length > 12 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.length > 12 && b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP") return "webp";
  return null;
}

export async function storePhoto(req: Request): Promise<{ url: string } | { error: string; status: number }> {
  let file: File | null = null;
  try { const f = (await req.formData()).get("file"); file = f instanceof File ? f : null; } catch { /* fallthrough */ }
  if (!file) return { error: "No file", status: 400 };
  return storeImageFile(file);
}

/** Checks (size, real image type) and stores one image. Shared by profile photos and the public quote form's job photos. */
export async function storeImageFile(file: File, max = MAX): Promise<{ url: string } | { error: string; status: number }> {
  if (file.size > max) return { error: `Photo must be ${Math.round(max / 1048576)} MB or smaller`, status: 413 };
  const buf = Buffer.from(await file.arrayBuffer());
  const ext = sniff(buf);
  if (!ext) return { error: "Use a JPG, PNG or WebP photo", status: 415 };
  if (convexConfigured()) {
    // Permanent storage in Convex: ask for a one-time upload URL, send the file, keep the returned id.
    const mime = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" }[ext];
    try {
      const uploadUrl = (await convexHttp().mutation(anyApi.db.generateUploadUrl, { secret: process.env.APP_SECRET as string })) as string;
      const up = await fetch(uploadUrl, { method: "POST", headers: { "Content-Type": mime }, body: new Uint8Array(buf) });
      const { storageId } = (await up.json()) as { storageId?: string };
      if (!up.ok || !storageId) throw new Error("upload failed");
      return { url: `/api/photo/${storageId}` };
    } catch { return { error: "Could not store the photo. Try again.", status: 502 }; }
  }
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const name = `${randomBytes(12).toString("hex")}.${ext}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, name), buf);
  return { url: `/api/photo/${name}` };
}

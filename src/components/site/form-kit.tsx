"use client";
import { useRef, useState, type ReactNode } from "react";
import { ImagePlus, X } from "lucide-react";
import { cn } from "@/lib/utils";

/** Shared look for every public form: a visible label above, a clearly bordered control, helper text underneath. */
export const control = "w-full rounded-lg border border-border-strong bg-card px-4 text-base text-foreground outline-none transition placeholder:text-muted-foreground hover:border-foreground/60 focus:border-foreground focus-visible:ring-2 focus-visible:ring-ring";
export const controlH = `${control} h-12`;

export function Field({ id, label, hint, optional, children, className }: { id: string; label: string; hint?: string; optional?: boolean; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between gap-3 text-[15px] font-semibold">
        <span>{label}</span>{optional && <span className="text-small font-normal text-muted-foreground">Optional</span>}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-small text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** Hidden from people; bots tend to fill every field. */
export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label>Company<input tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} /></label></div>;
}

/** Shrinks a phone photo before upload (long side 1600 px, JPEG), so three of them stay well under the host's request limit. */
async function shrink(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    c.getContext("2d")?.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.82));
    return blob ? new File([blob], "photo.jpg", { type: "image/jpeg" }) : file;
  } catch { return file; }
}

export type Pick = { id: string; file: File; url: string };

/** Up to `max` photos, with previews and a remove button on each. */
export function PhotoPicker({ picks, setPicks, max = 3 }: { picks: Pick[]; setPicks: (p: Pick[]) => void; max?: number }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const add = async (list: FileList | null) => {
    if (!list) return;
    setErr(""); setBusy(true);
    const next = [...picks];
    for (const f of Array.from(list)) {
      if (next.length >= max) { setErr(`You can add up to ${max} photos.`); break; }
      if (!/^image\/(jpeg|png|webp)$/i.test(f.type) && !/\.(jpe?g|png|webp)$/i.test(f.name)) { setErr("Please choose JPG, PNG or WebP photos."); continue; }
      const small = await shrink(f);
      next.push({ id: `${Date.now()}-${next.length}`, file: small, url: URL.createObjectURL(small) });
    }
    setPicks(next); setBusy(false);
    if (input.current) input.current.value = "";
  };
  return (
    <div>
      <ul className="flex flex-wrap gap-3">
        {picks.map((p) => (
          <li key={p.id} className="relative h-24 w-24 overflow-hidden rounded-lg border border-border-strong bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.url} alt="A photo you added" className="h-full w-full object-cover" />
            <button type="button" aria-label="Remove photo" onClick={() => { URL.revokeObjectURL(p.url); setPicks(picks.filter((x) => x.id !== p.id)); }}
              className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-inverse text-inverse-foreground"><X className="h-4 w-4" aria-hidden /></button>
          </li>
        ))}
        {picks.length < max && (
          <li>
            <button type="button" onClick={() => input.current?.click()} disabled={busy}
              className={cn("flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-border-strong bg-card text-small font-medium transition hover:bg-muted", busy && "opacity-60")}>
              <ImagePlus className="h-6 w-6" aria-hidden />{busy ? "Adding…" : "Add photo"}
            </button>
          </li>
        )}
      </ul>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" tabIndex={-1} aria-label="Choose photos" onChange={(e) => void add(e.target.files)} />
      {err && <p role="alert" className="mt-2 text-small font-medium text-destructive">{err}</p>}
    </div>
  );
}

/** Posts one public request (multipart: the fields as JSON, plus any photos). Returns an error message, or null when it worked. */
export async function postRequest(data: Record<string, unknown>, photos: Pick[] = []): Promise<string | null> {
  const fd = new FormData();
  fd.set("data", JSON.stringify(data));
  photos.forEach((p) => fd.append("photo", p.file));
  try {
    const res = await fetch("/api/request", { method: "POST", body: fd });
    if (res.ok) return null;
    const j = (await res.json().catch(() => ({}))) as { error?: string };
    return j.error ?? "Something went wrong. Please try again.";
  } catch { return "We could not send that. Check your connection and try again."; }
}

export const validContact = (c: string) => {
  const t = c.trim(), d = t.replace(/\D/g, "");
  return t.includes("@") ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t) : d.length >= 7 && d.length <= 15 && /^[0-9+()\-\s.]+$/.test(t);
};

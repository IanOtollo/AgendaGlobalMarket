"use client";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Camera, CheckCircle2, Eye, EyeOff, KeyRound, MapPin, ShieldCheck, Star } from "lucide-react";
import { cn, ease, fmtDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Stars } from "@/components/ui/stars";
import { ProfileGlyph } from "@/components/site/profile-glyph";
import { useProProfile } from "@/components/pro/use-pro";
import { ProProfileSkeleton } from "@/components/pro/skeletons";
import { LANGUAGES } from "@/lib/languages";
import type { ProProfile } from "@/server/pro-profile"; // type only

const AVAIL = [["today", "Available today"], ["week", "This week"], ["booked", "Fully booked"]] as const;
const card = "rounded-card border border-border bg-card p-5";
const rise = (delay = 0) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, ease, delay } });
const monthLabel = (m: string) => { const [y, mo] = m.split("-").map(Number); return new Date(y, (mo || 1) - 1, 1).toLocaleDateString("en-GB", { month: "short", year: "numeric" }); };

function Note({ kind, children }: { kind: "ok" | "error"; children: React.ReactNode }) {
  return <p role={kind === "error" ? "alert" : "status"} className={cn("rounded-xl p-3 text-sm", kind === "error" ? "bg-destructive/10 text-destructive" : "bg-success/10 text-success-text")}>{children}</p>;
}

export default function ProProfilePage() {
  const { profile, setProfile, error } = useProProfile();
  if (!profile) return error ? <p role="alert" className="py-20 text-center text-sm text-destructive">{error}</p> : <ProProfileSkeleton />;
  return <Profile p={profile} onChange={setProfile} />;
}

function Profile({ p, onChange }: { p: ProProfile; onChange: (p: ProProfile) => void }) {
  // ----- photo -----
  const fileRef = useRef<HTMLInputElement>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoMsg, setPhotoMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const upload = async (file?: File) => {
    if (!file) return;
    setPhotoBusy(true); setPhotoMsg(null);
    const fd = new FormData(); fd.append("file", file);
    try {
      const r = await fetch("/api/pro/photo", { method: "POST", body: fd });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { onChange(j); setPhotoMsg({ kind: "ok", text: "Profile picture updated." }); } else setPhotoMsg({ kind: "error", text: j.error ?? "Upload failed. Try again." });
    } catch { setPhotoMsg({ kind: "error", text: "Could not reach the server. Check your connection." }); }
    setPhotoBusy(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  // ----- details -----
  const [bio, setBio] = useState(p.bio);
  const [languages, setLanguages] = useState<string[]>(p.languages);
  const [availability, setAvailability] = useState(p.availability ?? "week");
  const [radius, setRadius] = useState(String(p.serviceRadiusKm ?? ""));
  const [phone, setPhone] = useState(p.phone);
  const [email, setEmail] = useState(p.email);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const dirty = bio !== p.bio || availability !== (p.availability ?? "week") || radius !== String(p.serviceRadiusKm ?? "") || phone !== p.phone || email !== p.email || languages.join() !== p.languages.join();
  const save = async () => {
    setBusy(true); setMsg(null);
    const body: Record<string, unknown> = { bio, languages, availability, phone, email };
    if (radius.trim()) body.serviceRadiusKm = Number(radius);
    try {
      const r = await fetch("/api/pro/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { onChange(j); setMsg({ kind: "ok", text: "Saved. Your public profile is updated." }); } else setMsg({ kind: "error", text: j.error ?? "Could not save. Try again." });
    } catch { setMsg({ kind: "error", text: "Could not reach the server. Check your connection." }); }
    setBusy(false);
  };

  // ----- password -----
  const [cur, setCur] = useState(""); const [nw, setNw] = useState(""); const [show, setShow] = useState(false);
  const [pwBusy, setPwBusy] = useState(false); const [pwMsg, setPwMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const changePw = async () => {
    setPwBusy(true); setPwMsg(null);
    try {
      const r = await fetch("/api/pro/password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ current: cur, next: nw }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { setCur(""); setNw(""); setPwMsg({ kind: "ok", text: "Password changed." }); } else setPwMsg({ kind: "error", text: j.error ?? "Could not change the password." });
    } catch { setPwMsg({ kind: "error", text: "Could not reach the server. Check your connection." }); }
    setPwBusy(false);
  };

  const { rating } = p;
  const maxDist = Math.max(1, ...rating.dist);

  return (
    <>
      <div className="bg-primary pb-20 text-primary-foreground">
        <div className="mx-auto flex max-w-3xl flex-col items-center px-4 pt-4 text-center">
          <div className="relative">
            <span className="flex h-28 w-28 items-end justify-center overflow-hidden rounded-full border-4 border-primary-foreground/20 bg-inverse">
              {p.photo /* eslint-disable-next-line @next/next/no-img-element */ ? <img src={p.photo} alt={`${p.name}'s profile picture`} className="h-full w-full object-cover" /> : <ProfileGlyph className="h-24 w-24 text-inverse-foreground/85" />}
            </span>
            <button onClick={() => fileRef.current?.click()} disabled={photoBusy} aria-label="Change profile picture"
              className="absolute -bottom-1 -right-1 flex h-10 w-10 items-center justify-center rounded-full border-4 border-primary bg-brand text-on-accent transition active:scale-95 disabled:opacity-60"><Camera className="h-4 w-4" aria-hidden /></button>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} tabIndex={-1} aria-hidden />
          </div>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight">{p.name}</h1>
          <p className="mt-1 text-sm text-primary-foreground/70">{p.category} · {p.years} {p.years === 1 ? "year" : "years"} experience</p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-primary-foreground/70"><MapPin className="h-3.5 w-3.5" aria-hidden />{p.area}</p>
          {photoBusy && <p className="mt-3 text-sm text-primary-foreground/80">Uploading…</p>}
        </div>
      </div>

      <main className="mx-auto -mt-12 max-w-3xl space-y-4 px-4 pb-28 lg:pb-16">
        {photoMsg && <Note kind={photoMsg.kind}>{photoMsg.text}</Note>}

        <motion.section {...rise()} className={cn(card, "grid grid-cols-3 divide-x divide-border p-0")}>
          {[[p.stats.completed, "Jobs completed"], [p.stats.active, "Active now"], [rating.count ? rating.avg.toFixed(1) : "–", "Rating"]].map(([v, l]) => (
            <div key={l as string} className="px-3 py-4 text-center"><p className="text-xl font-semibold tabular-nums">{v}</p><p className="mt-0.5 text-xs text-muted-foreground">{l}</p></div>
          ))}
        </motion.section>

        <motion.section {...rise(0.05)} className={card}>
          <h2 className="flex items-center gap-2 text-base font-semibold"><Star className="h-4 w-4" aria-hidden /> Ratings and reviews</h2>
          {rating.count ? (
            <div className="mt-4 flex items-center gap-5">
              <div className="shrink-0 text-center">
                <p className="text-4xl font-semibold tabular-nums">{rating.avg.toFixed(1)}</p>
                <Stars value={Math.round(rating.avg)} />
                <p className="mt-1 text-xs text-muted-foreground">{rating.count} rating{rating.count === 1 ? "" : "s"}</p>
              </div>
              <ul className="min-w-0 flex-1 space-y-1.5" aria-label="Rating breakdown">
                {[5, 4, 3, 2, 1].map((n) => (
                  <li key={n} className="flex items-center gap-2 text-xs">
                    <span className="w-3 tabular-nums text-muted-foreground">{n}</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary" style={{ width: `${(rating.dist[n - 1] / maxDist) * 100}%` }} /></span>
                    <span className="w-6 text-right tabular-nums text-muted-foreground">{rating.dist[n - 1]}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : <p className="mt-3 text-sm text-muted-foreground">No ratings yet. After you complete a job the customer is sent a link to rate your work.</p>}

          {p.reviews.length > 0 && (
            <ul className="mt-5 divide-y divide-border border-t border-border">
              {p.reviews.slice(0, 6).map((r, i) => (
                <li key={i} className="py-3.5">
                  <div className="flex items-center justify-between gap-3"><Stars value={r.stars} /><span className="text-xs text-muted-foreground">{monthLabel(r.month)}</span></div>
                  <p className="mt-1.5 break-words text-sm">{r.comment}</p>
                  {r.job && <p className="mt-1 text-xs text-muted-foreground">{r.job}</p>}
                </li>
              ))}
            </ul>
          )}
        </motion.section>

        <motion.section {...rise(0.1)} className={cn(card, "space-y-5")}>
          <div>
            <h2 className="text-base font-semibold">About you</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">{p.listed ? "This is shown to customers on the public website." : "You are not listed on the public site right now. Ask the office to list you."}</p>
          </div>
          <Field label="Short bio"><Textarea value={bio} maxLength={600} rows={4} onChange={(e) => setBio(e.target.value)} placeholder="What you do best, and what customers can expect" /></Field>

          <fieldset>
            <legend className="mb-2 text-sm font-medium text-muted-foreground">Availability</legend>
            <div className="grid grid-cols-3 gap-2">
              {AVAIL.map(([k, label]) => (
                <button type="button" key={k} onClick={() => setAvailability(k)} aria-pressed={availability === k}
                  className={cn("rounded-xl border px-2 py-2.5 text-center text-sm font-medium leading-tight transition", availability === k ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted")}>{label}</button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 text-sm font-medium text-muted-foreground">Languages you speak</legend>
            <div className="flex flex-wrap gap-2">
              {LANGUAGES.map((l) => {
                const on = languages.includes(l);
                return <button type="button" key={l} aria-pressed={on} onClick={() => setLanguages((s) => (on ? s.filter((x) => x !== l) : [...s, l]))}
                  className={cn("rounded-full border px-3.5 py-1.5 text-sm transition", on ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:bg-muted")}>{l}</button>;
              })}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Service radius (km)"><Input type="number" inputMode="numeric" min={1} max={100} value={radius} onChange={(e) => setRadius(e.target.value)} /></Field>
            <Field label="Phone (private)"><Input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" /></Field>
            <Field label="Email (private)"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></Field>
          </div>
          <p className="text-xs text-muted-foreground">Your phone and email are only for the office. Customers always contact the main office line.</p>
          {msg && <Note kind={msg.kind}>{msg.text}</Note>}
          <Button className="w-full sm:w-auto" disabled={busy || !dirty} onClick={save}>{busy ? "Saving…" : "Save changes"}</Button>
        </motion.section>

        <motion.section {...rise(0.15)} className={card}>
          <h2 className="flex items-center gap-2 text-base font-semibold"><ShieldCheck className="h-4 w-4" aria-hidden /> Your credentials</h2>
          {p.qualifications.length ? (
            <div className="mt-3 flex flex-wrap gap-2">{p.qualifications.map((q) => <span key={q} className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-sm"><CheckCircle2 className="h-3.5 w-3.5 text-success-text" aria-hidden />{q}</span>)}</div>
          ) : <p className="mt-2 text-sm text-muted-foreground">No qualifications on record yet.</p>}
          <p className="mt-4 text-xs text-muted-foreground">Qualifications, trade, years of experience and your area are kept by the office{p.joinedOn ? `. You joined on ${fmtDate(p.joinedOn)}` : ""}. Ask the office to update them.</p>
        </motion.section>

        <motion.section {...rise(0.2)} className={cn(card, "space-y-4")}>
          <h2 className="flex items-center gap-2 text-base font-semibold"><KeyRound className="h-4 w-4" aria-hidden /> Change password</h2>
          <Field label="Current password"><Input type={show ? "text" : "password"} value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="current-password" /></Field>
          <Field label="New password (at least 10 characters)"><Input type={show ? "text" : "password"} value={nw} onChange={(e) => setNw(e.target.value)} autoComplete="new-password" /></Field>
          <button type="button" onClick={() => setShow((s) => !s)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">{show ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}{show ? "Hide" : "Show"} passwords</button>
          {pwMsg && <Note kind={pwMsg.kind}>{pwMsg.text}</Note>}
          <Button variant="secondary" className="w-full sm:w-auto" disabled={pwBusy || !cur || nw.length < 10} onClick={changePw}>{pwBusy ? "Changing…" : "Change password"}</Button>
        </motion.section>
      </main>
    </>
  );
}

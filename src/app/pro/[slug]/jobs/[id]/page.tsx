"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, CalendarDays, CheckCircle2, Clock, Lock, MapPin, Navigation, Package, Phone, Play, Plus, Trash2, Wrench } from "lucide-react";
import { cn, ease, fmtDate, money, uid } from "@/lib/utils";
import { slot } from "@/lib/schedule";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/field";
import { proAct, useProJobs } from "@/components/pro/use-pro";
import { StatusPill, Stepper, mapsUrl, reviewLabel, telOf } from "@/components/pro/bits";
import { ProJobSkeleton } from "@/components/pro/skeletons";
import type { WorkOrder } from "@/lib/types";

type Line = { id: string; kind: "service" | "part"; description: string; qty: string; unitPrice: string };
const num = (s: string) => (s.trim() === "" ? NaN : Number(s));
const card = "rounded-card border border-border bg-card p-5";
const rise = (delay = 0) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, ease, delay } });
const big = "inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition active:scale-[0.98]";

export default function ProJob() {
  const { id } = useParams<{ id: string }>();
  const { data, error, reload } = useProJobs();
  const job = data?.jobs.find((j) => j.id === id);

  // The pro's own lines, tasks and notes are edited here and only sent when they press Save or Complete.
  const [lines, setLines] = useState<Line[]>([]);
  const [done, setDone] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [msg, setMsg] = useState<{ kind: "error" | "ok"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const loaded = useRef("");

  // Load the editor once per job, and again only when the server's copy changes after an action. A background refresh never
  // overwrites what the pro is typing, because the key changes only after their own save or the office's edit.
  const key = job ? JSON.stringify([job.status, job.items.filter((i) => i.mine), job.proNotes, job.tasks]) : "";
  useEffect(() => {
    if (!job || loaded.current === key) return;
    loaded.current = key;
    setLines(job.items.filter((i) => i.mine).map((i) => ({ id: i.id, kind: i.kind, description: i.description, qty: String(i.qty), unitPrice: String(i.unitPrice) })));
    setDone(job.tasks.filter((t) => t.done).map((t) => t.id));
    setNotes(job.proNotes);
  }, [job, key]);

  const back = `/pro/${data?.me.slug ?? ""}/work-orders`;
  if (!data) return error ? <p role="alert" className="py-20 text-center text-sm text-destructive">{error}</p> : <ProJobSkeleton />;
  if (!job) {
    return (
      <div className="px-4 py-24 text-center">
        <p className="font-semibold">This job is not on your list.</p>
        <Link href={back} className="mt-3 inline-block text-sm font-medium underline underline-offset-4">Back to work orders</Link>
      </div>
    );
  }

  const editable = job.canEdit;
  const officeLines = job.items.filter((i) => !i.mine);
  const myTotal = lines.reduce((s, l) => s + (num(l.qty) || 0) * (num(l.unitPrice) || 0), 0);
  const officeTotal = officeLines.reduce((s, i) => s + i.qty * i.unitPrice, 0);
  const invoiceTotal = myTotal + officeTotal;
  const over = job.quote ? invoiceTotal - job.quote : 0; // above the office's estimate
  const edit = (lid: string, p: Partial<Line>) => setLines((ls) => ls.map((l) => (l.id === lid ? { ...l, ...p } : l)));
  const valid = () => {
    if (lines.some((l) => !l.description.trim())) return "Give every line a description.";
    if (lines.some((l) => !(num(l.qty) > 0) || !(num(l.unitPrice) >= 0))) return "Check the quantity and price on every line.";
    return "";
  };
  const run = async (body: Record<string, unknown>, okText: string) => {
    setBusy(true); setMsg(null);
    const r = await proAct(job.id, body);
    if (r.ok) { setMsg({ kind: "ok", text: okText }); await reload(); } else setMsg({ kind: "error", text: r.error });
    setBusy(false);
  };
  const payload = () => ({ items: lines.map((l) => ({ id: l.id, kind: l.kind, description: l.description, qty: num(l.qty), unitPrice: num(l.unitPrice) })), proNotes: notes, taskDone: done });
  const save = (complete: boolean) => {
    const bad = valid();
    if (bad) { setMsg({ kind: "error", text: bad }); setConfirming(false); return; }
    setConfirming(false);
    run({ action: complete ? "complete" : "save", ...payload() }, complete ? "Job completed. The office will review your charges." : "Saved.");
  };

  const review = reviewLabel(job);
  const tel = telOf(job.customer.phone);
  const when = job.date ? `${fmtDate(job.date)}${job.time ? ` · ${slot(job as unknown as WorkOrder)}` : ""}` : "Time not set";

  return (
    <>
      <div className="bg-primary pb-16 text-primary-foreground">
        <div className="mx-auto max-w-3xl px-4 pt-2">
          <Link href={back} className="inline-flex items-center gap-2 rounded-lg py-2 text-sm text-primary-foreground/80 transition hover:text-primary-foreground"><ArrowLeft className="h-4 w-4" aria-hidden /> Work orders</Link>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusPill status={job.status} />
            {job.priority === "urgent" && <span className="rounded-full bg-destructive px-2.5 py-1 text-xs font-semibold text-primary-foreground">Urgent</span>}
            <span className="text-xs tabular-nums text-primary-foreground/70">{job.no}</span>
          </div>
          <h1 className="mt-2 break-words text-2xl font-semibold leading-tight tracking-tight">{job.title}</h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-primary-foreground/75">
            <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4" aria-hidden />{when}</span>
            <span className="inline-flex items-center gap-1.5"><Wrench className="h-4 w-4" aria-hidden />{job.category}{job.type ? ` · ${job.type}` : ""}</span>
          </p>
          <div className="mt-5"><Stepper status={job.status} /></div>
        </div>
      </div>

      <main className="mx-auto -mt-8 max-w-3xl space-y-4 px-4 pb-36 lg:pb-28">
        {job.description && <motion.section {...rise()} className={card}><h2 className="text-sm font-semibold">About this job</h2><p className="mt-2 whitespace-pre-line break-words text-sm text-muted-foreground">{job.description}</p></motion.section>}

        <motion.section {...rise(0.04)} className={card}>
          <h2 className="text-sm font-semibold">Customer</h2>
          <p className="mt-2 break-words text-lg font-semibold">{job.customer.name || "Customer"}</p>
          {job.customer.address && <p className="mt-1 flex items-start gap-2 break-words text-sm text-muted-foreground"><MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />{job.customer.address}</p>}
          {(tel || job.customer.address) && (
            <div className="mt-4 flex gap-2">
              {tel && <a href={`tel:${tel}`} className={cn(big, "bg-brand text-on-accent")}><Phone className="h-4 w-4" aria-hidden /> Call</a>}
              {job.customer.address && <a href={mapsUrl(job.customer.address)} target="_blank" rel="noopener noreferrer" className={cn(big, "border border-border hover:bg-muted")}><Navigation className="h-4 w-4" aria-hidden /> Directions</a>}
            </div>
          )}
        </motion.section>

        {job.canStart && (
          <motion.section {...rise(0.08)} className={cn(card, "border-primary/30")}>
            <h2 className="text-base font-semibold">Ready to begin?</h2>
            <p className="mt-1 text-sm text-muted-foreground">Starting tells the office you are on site, and opens your charges so you can fill them in as you work.</p>
            <button disabled={busy} onClick={() => run({ action: "start" }, "Job started. You can add your charges now.")} className={cn(big, "mt-4 w-full bg-brand text-on-accent disabled:opacity-60")}><Play className="h-4 w-4" aria-hidden /> {busy ? "Starting…" : "Start job"}</button>
          </motion.section>
        )}

        {job.tasks.length > 0 && (
          <motion.section {...rise(0.08)} className={card}>
            <h2 className="text-sm font-semibold">Tasks <span className="font-normal text-muted-foreground">({done.length} of {job.tasks.length} done)</span></h2>
            <ul className="mt-3 space-y-1">
              {job.tasks.map((t) => (
                <li key={t.id}>
                  <label className={cn("flex items-start gap-3 rounded-xl px-3 py-2.5 text-sm transition", editable ? "cursor-pointer hover:bg-muted" : "opacity-80")}>
                    <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-[hsl(var(--primary))]" disabled={!editable} checked={done.includes(t.id)} onChange={(e) => setDone((d) => (e.target.checked ? [...d, t.id] : d.filter((x) => x !== t.id)))} />
                    <span className={cn("break-words", done.includes(t.id) && "text-muted-foreground line-through")}>{t.title}</span>
                  </label>
                </li>
              ))}
            </ul>
          </motion.section>
        )}

        {(editable || job.status === "completed") && (
          <motion.section {...rise(0.1)} className={card}>
            <div className="flex items-start justify-between gap-3">
              <div><h2 className="text-base font-semibold">Service charge and spare parts</h2><p className="mt-0.5 text-sm text-muted-foreground">Your labour and any parts you bought. These go onto the customer&apos;s invoice.</p></div>
              {!editable && <Lock className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" aria-label="Locked" />}
            </div>

            {officeLines.length > 0 && (
              <div className="mt-4 overflow-hidden rounded-xl border border-border">
                <ul className="divide-y divide-border text-sm">{officeLines.map((i) => (
                  <li key={i.id} className="flex items-baseline justify-between gap-3 px-4 py-2.5"><span className="min-w-0 break-words">{i.description} <span className="text-muted-foreground">× {i.qty}</span></span><span className="shrink-0 tabular-nums">{money(i.qty * i.unitPrice)}</span></li>
                ))}</ul>
                <p className="bg-muted/50 px-4 py-1.5 text-xs text-muted-foreground">Added by the office</p>
              </div>
            )}

            <ul className="mt-4 space-y-3">
              {lines.map((l) => (
                <li key={l.id} className="rounded-xl border border-border p-3.5">
                  <div className="flex items-center gap-2">
                    <div role="group" aria-label="Type" className="inline-flex shrink-0 rounded-lg bg-muted p-0.5">
                      {([["service", "Service", Wrench], ["part", "Part", Package]] as const).map(([k, label, Icon]) => (
                        <button type="button" key={k} disabled={!editable} aria-pressed={l.kind === k} onClick={() => edit(l.id, { kind: k })}
                          className={cn("inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition", l.kind === k ? "bg-card shadow-sm" : "text-muted-foreground")}><Icon className="h-3.5 w-3.5" aria-hidden />{label}</button>
                      ))}
                    </div>
                    <span className="flex-1" />
                    {editable && <button onClick={() => setLines((ls) => ls.filter((x) => x.id !== l.id))} aria-label="Remove line" className="rounded-lg p-2 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"><Trash2 className="h-4 w-4" /></button>}
                  </div>
                  <Input value={l.description} disabled={!editable} maxLength={120} onChange={(e) => edit(l.id, { description: e.target.value })} placeholder={l.kind === "part" ? "e.g. Tap washer set" : "e.g. Labour, 2 hours"} className="mt-3" aria-label="Description" />
                  <div className="mt-3 grid grid-cols-[5rem_1fr_auto] items-center gap-3">
                    <Input type="number" inputMode="decimal" min={0} step="any" value={l.qty} disabled={!editable} onChange={(e) => edit(l.id, { qty: e.target.value })} aria-label="Quantity" />
                    <Input type="number" inputMode="decimal" min={0} step="any" value={l.unitPrice} disabled={!editable} onChange={(e) => edit(l.id, { unitPrice: e.target.value })} aria-label="Price each (KES)" placeholder="Price each" />
                    <span className="min-w-[5.5rem] text-right text-sm font-semibold tabular-nums">{money((num(l.qty) || 0) * (num(l.unitPrice) || 0))}</span>
                  </div>
                </li>
              ))}
              {!lines.length && <li className="rounded-xl border border-dashed border-border-strong/40 px-4 py-8 text-center text-sm text-muted-foreground">{editable ? "No charges yet. Add your labour first, then any parts." : "No charges were entered."}</li>}
            </ul>

            {editable && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setLines((ls) => [...ls, { id: uid("li"), kind: "service", description: "", qty: "1", unitPrice: "" }])} className={cn(big, "border border-dashed border-border-strong/60 hover:bg-muted")}><Plus className="h-4 w-4" aria-hidden /> Service charge</button>
                <button type="button" onClick={() => setLines((ls) => [...ls, { id: uid("li"), kind: "part", description: "", qty: "1", unitPrice: "" }])} className={cn(big, "border border-dashed border-border-strong/60 hover:bg-muted")}><Plus className="h-4 w-4" aria-hidden /> Spare part</button>
              </div>
            )}

            {job.quote != null && (
              <p className="mt-5 flex items-start justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3 text-sm">
                <span><span className="block font-semibold">Estimate from the office</span><span className="text-xs text-muted-foreground">What the customer was told. Your charges should be close to this, or explain why in your notes.</span></span>
                <span className="shrink-0 text-base font-semibold tabular-nums">{money(job.quote)}</span>
              </p>
            )}
            <dl className={cn("space-y-1.5 rounded-xl bg-muted/60 p-4 text-sm", job.quote != null ? "mt-3" : "mt-5")}>
              {officeTotal > 0 && <div className="flex justify-between"><dt className="text-muted-foreground">Added by the office</dt><dd className="tabular-nums">{money(officeTotal)}</dd></div>}
              <div className="flex justify-between"><dt className="text-muted-foreground">Your charges</dt><dd className="tabular-nums">{money(myTotal)}</dd></div>
              <div className="flex items-baseline justify-between border-t border-border pt-2 text-base font-semibold"><dt>Invoice total</dt><dd className="text-xl tabular-nums">{money(invoiceTotal)}</dd></div>
              {job.quote != null && invoiceTotal > 0 && (
                <div className={cn("flex justify-between rounded-lg px-3 py-2 text-xs", over > 0 ? "bg-warning/10 text-warning-text" : "bg-card text-muted-foreground")}>
                  <dt>{over === 0 ? "Same as the estimate" : over > 0 ? "Above the estimate" : "Below the estimate"}</dt>
                  <dd className="font-semibold tabular-nums">{over === 0 ? "none" : (over > 0 ? "+" : "-") + money(Math.abs(over))}</dd>
                </div>
              )}
            </dl>
          </motion.section>
        )}

        {(editable || job.proNotes) && (
          <motion.section {...rise(0.12)} className={card}>
            <h2 className="text-sm font-semibold">Notes</h2>
            <Textarea className="mt-3" value={notes} disabled={!editable} maxLength={1000} onChange={(e) => setNotes(e.target.value)} placeholder="What you found and what you did (optional)" />
          </motion.section>
        )}

        {msg && <p role={msg.kind === "error" ? "alert" : "status"} className={cn("rounded-xl p-3.5 text-sm", msg.kind === "error" ? "bg-destructive/10 text-destructive" : "bg-success/10 text-success-text")}>{msg.text}</p>}

        {job.status === "completed" && (
          <div className="flex items-start gap-3 rounded-card border border-border bg-card p-5 text-sm">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-success/10 text-success-text"><CheckCircle2 className="h-5 w-5" aria-hidden /></span>
            <p className="text-muted-foreground"><span className="block font-semibold text-foreground">Job complete{review ? ` · ${review}` : ""}</span>It is locked now. If something needs correcting, ask the office to reopen it.</p>
          </div>
        )}
      </main>

      {editable && (
        <div className="fixed inset-x-0 bottom-0 z-[46] border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:left-60">
          <div className="mx-auto max-w-3xl px-4 py-3">
            {confirming ? (
              <div className="space-y-3">
                <p className="flex items-start gap-2 text-sm"><Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />Mark this job complete? You will not be able to change the charges afterwards.</p>
                <div className="flex gap-2">
                  <Button variant="secondary" className="flex-1" onClick={() => setConfirming(false)}>Not yet</Button>
                  <button disabled={busy} onClick={() => save(true)} className={cn(big, "bg-brand text-on-accent disabled:opacity-60")}>{busy ? "Completing…" : "Yes, complete"}</button>
                </div>
              </div>
            ) : (
              <div className="flex gap-2">
                <Button variant="secondary" className="flex-1 py-3" disabled={busy} onClick={() => save(false)}>{busy ? "Saving…" : "Save"}</Button>
                <button disabled={busy} onClick={() => { const bad = valid(); if (bad) setMsg({ kind: "error", text: bad }); else setConfirming(true); }} className={cn(big, "bg-brand text-on-accent disabled:opacity-60")}><CheckCircle2 className="h-4 w-4" aria-hidden /> Mark complete</button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

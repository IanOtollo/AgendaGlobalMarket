"use client";
import { useEffect, useState } from "react";
import { CalendarCheck, CheckCircle2, FileText, MapPin, MessageCircle, Send } from "lucide-react";
import { Button } from "@/components/ds/button";
import { Select } from "@/components/ui/select";
import { AREA_LIST } from "@/lib/areas";
import { waUrl } from "@/lib/contact";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { useLocation, useTrades } from "./providers";
import { Field, Honeypot, PhotoPicker, controlH, control, postRequest, validContact, type Pick } from "./form-kit";

const TIMES = [["", "Any time"], ["08:00", "Morning (from 8 am)"], ["12:00", "Midday (from 12 pm)"], ["15:00", "Afternoon (from 3 pm)"]] as const;
const ELSEWHERE = "Somewhere else";
const EMPTY = { service: "", area: "", town: "", detail: "", message: "", date: "", time: "", name: "", contact: "", company: "" };

/**
 * One form for the two things a customer wants first: a quotation, or a visit booked for a day. Pick the service, say where the job
 * is, describe it, add photos. The request lands in the admin under Requests, where the office quotes and assigns a verified pro.
 */
export function QuoteForm({ phone: officePhone, service, area: initialArea, mode: initialMode = "quote", id = "quote" }: { phone: string; service?: string; area?: string; mode?: "quote" | "booking"; id?: string }) {
  const trades = useTrades();
  const loc = useLocation();
  const [mode, setMode] = useState<"quote" | "booking">(initialMode);
  const [f, setF] = useState({ ...EMPTY, service: service ?? "", area: initialArea && AREA_LIST.some((a) => a.name === initialArea) ? initialArea : "" });
  // A line typed in the home page panel is handed over here (kept out of the address bar, which is logged and shared).
  useEffect(() => {
    try { const n = sessionStorage.getItem("agm-note"); if (n) { setF((x) => (x.message ? x : { ...x, message: n })); sessionStorage.removeItem("agm-note"); } } catch { /* nothing to carry over */ }
  }, []);
  const [photos, setPhotos] = useState<Pick[]>([]);
  const [openedAt] = useState(() => Date.now());
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const area = f.area || loc.area?.name || "";
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => { setF((x) => ({ ...x, [k]: e.target.value })); setError(""); };
  const today = new Date().toISOString().slice(0, 10);
  const where = area === ELSEWHERE ? f.town.trim() : area;
  const place = [where, f.detail.trim()].filter(Boolean).join(", ");

  const check = () => {
    if (!f.service) return "Choose the service you need.";
    if (!where) return area === ELSEWHERE ? "Tell us which town the job is in." : "Choose the area the job is in.";
    if (!f.message.trim()) return "Describe the job in a sentence or two.";
    if (mode === "booking" && !f.date) return "Choose the day you would like us to visit.";
    if (!f.name.trim()) return "Please add your name.";
    if (!validContact(f.contact)) return "Please add a phone number or email the office can reach you on.";
    return "";
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const problem = check();
    if (problem) { setError(problem); return; }
    setState("sending"); setError("");
    const err = await postRequest({
      kind: mode, name: f.name, contact: f.contact, service: f.service, area: place, message: f.message,
      preferredDate: f.date || undefined, preferredTime: f.time || undefined, company: f.company, openedAt,
    }, photos);
    if (err) { setError(err); setState("idle"); return; }
    track(mode === "booking" ? "booking_requested" : "quote_requested", { service: f.service, photos: photos.length });
    setState("sent");
  }

  if (state === "sent") {
    const steps = ["The office reviews your job and photos.", `We contact you on ${f.contact.trim()} with ${mode === "booking" ? "a confirmed time and the price" : "your quotation"}.`, "A verified professional is assigned only after you agree."];
    return (
      <div role="status" className="rounded-card border border-border bg-card p-6 sm:p-8">
        <CheckCircle2 className="h-10 w-10 text-success" aria-hidden />
        <h3 className="mt-4 text-h3">Thank you, {f.name.trim().split(" ")[0]}. {mode === "booking" ? "Your visit request is with the office." : "Your quotation request is with the office."}</h3>
        <ol className="mt-5 max-w-[56ch] space-y-3 text-base leading-relaxed">
          {steps.map((t, i) => (
            <li key={t} className="flex gap-3"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-small font-semibold text-on-accent">{i + 1}</span>{t}</li>
          ))}
        </ol>
        <Button variant="secondary" className="mt-6" onClick={() => { setF({ ...EMPTY, service: service ?? "" }); setPhotos([]); setState("idle"); }}>Send another request</Button>
      </div>
    );
  }

  const intro = mode === "booking" ? "Hi, I would like to book a visit." : "Hi, I would like a quotation.";
  const wa = waUrl(officePhone, [intro, f.service && `Service: ${f.service}`, place && `Location: ${place}`, f.message.trim() && `Job: ${f.message.trim()}`, f.name && `Name: ${f.name.trim()}`].filter(Boolean).join("\n"));
  const n = (k: number) => (mode === "booking" ? k + 1 : k);

  return (
    <form id={id} onSubmit={submit} noValidate className="relative space-y-6 rounded-card border border-border bg-card p-5 sm:p-8">
      <div role="tablist" aria-label="What would you like to do?" className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
        {([["quote", "Request a quotation", FileText], ["booking", "Book a visit", CalendarCheck]] as const).map(([k, l, Icon]) => (
          <button key={k} type="button" role="tab" aria-selected={mode === k} onClick={() => { setMode(k); setError(""); }}
            className={cn("flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-[15px] font-semibold transition", mode === k ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground")}>
            <Icon className="h-4 w-4" aria-hidden />{l}
          </button>
        ))}
      </div>

      <fieldset className="space-y-5">
        <legend className="mb-3 text-small font-semibold uppercase tracking-wide text-muted-foreground">1 · The job</legend>
        <Field id={`${id}-service`} label="Service">
          <Select id={`${id}-service`} value={f.service} onChange={set("service")} className={controlH}>
            <option value="">Choose a service…</option>
            {trades.map((t) => <option key={t.slug} value={t.name}>{t.name}</option>)}
          </Select>
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id={`${id}-area`} label="Area" hint={loc.area && !f.area ? "Filled in from your location. Change it if the job is elsewhere." : undefined}>
            <Select id={`${id}-area`} value={area} onChange={set("area")} className={controlH}>
              <option value="">Choose an area…</option>
              {AREA_LIST.map((a) => <option key={a.slug} value={a.name}>{a.name}</option>)}
              <option value={ELSEWHERE}>{ELSEWHERE} (outside the list)</option>
            </Select>
          </Field>
          {area === ELSEWHERE
            ? <Field id={`${id}-town`} label="Town"><input id={`${id}-town`} maxLength={60} value={f.town} onChange={set("town")} className={controlH} /></Field>
            : <Field id={`${id}-detail`} label="Building or landmark" optional><input id={`${id}-detail`} maxLength={80} value={f.detail} onChange={set("detail")} placeholder="Estate, building, floor…" className={controlH} /></Field>}
        </div>
        <Field id={`${id}-message`} label="Describe the job" hint="What is wrong, or what needs doing? The more detail, the more accurate the quotation.">
          <textarea id={`${id}-message`} rows={4} maxLength={1500} value={f.message} onChange={set("message")} placeholder="For example: kitchen tap leaking under the sink, water pooling in the cabinet." className={`${control} py-3`} />
        </Field>
        <div>
          <p className="mb-1.5 flex items-baseline justify-between text-[15px] font-semibold"><span>Photos</span><span className="text-small font-normal text-muted-foreground">Optional, up to 3</span></p>
          <PhotoPicker picks={photos} setPicks={setPhotos} />
          <p className="mt-1.5 text-small text-muted-foreground">Photos help us quote correctly. Only the office sees them.</p>
        </div>
      </fieldset>

      {mode === "booking" && (
        <fieldset className="space-y-5">
          <legend className="mb-3 text-small font-semibold uppercase tracking-wide text-muted-foreground">2 · When</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id={`${id}-date`} label="Day"><input id={`${id}-date`} type="date" min={today} value={f.date} onChange={set("date")} className={controlH} /></Field>
            <Field id={`${id}-time`} label="Time" hint="The office confirms the exact time with you.">
              <Select id={`${id}-time`} value={f.time} onChange={set("time")} className={controlH}>{TIMES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>
            </Field>
          </div>
        </fieldset>
      )}

      <fieldset className="space-y-5">
        <legend className="mb-3 text-small font-semibold uppercase tracking-wide text-muted-foreground">{n(2)} · How to reach you</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id={`${id}-name`} label="Your name"><input id={`${id}-name`} autoComplete="name" maxLength={80} value={f.name} onChange={set("name")} className={controlH} /></Field>
          <Field id={`${id}-contact`} label="Phone number or email"><input id={`${id}-contact`} autoComplete="tel email" maxLength={120} value={f.contact} onChange={set("contact")} className={controlH} /></Field>
        </div>
      </fieldset>

      <Honeypot value={f.company} onChange={(v) => setF((x) => ({ ...x, company: v }))} />
      {error && <p role="alert" className="text-[15px] font-medium text-destructive">{error}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="accent" size="lg" disabled={state === "sending"}><Send className="h-5 w-5" aria-hidden />{state === "sending" ? "Sending…" : mode === "booking" ? "Request this visit" : "Request my quotation"}</Button>
        {wa && <a href={wa} target="_blank" rel="noreferrer noopener" onClick={() => track("whatsapp_clicked", { from: "quote_form" })} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-border-strong bg-card px-6 text-base font-semibold transition hover:bg-muted"><MessageCircle className="h-5 w-5" aria-hidden />Send on WhatsApp instead</a>}
      </div>
      <p className="flex items-start gap-2 text-small text-muted-foreground"><MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />Your details go to the office only. They are never shown on the website or shared with other customers.</p>
    </form>
  );
}

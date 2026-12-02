"use client";
import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ds/button";
import { Select } from "@/components/ui/select";
import { AREA_LIST } from "@/lib/areas";
import { track } from "@/lib/analytics";
import { useTrades } from "./providers";
import { Field, Honeypot, control, controlH, postRequest, validContact } from "./form-kit";

const EMPTY = { name: "", contact: "", service: "", years: "", area: "", qualifications: "", company: "" };

/** A tradesperson applies to join. It reaches the office as an application; nobody is listed until the office has vetted and verified them. */
export function JoinForm() {
  const trades = useTrades();
  const [f, setF] = useState(EMPTY);
  const [openedAt] = useState(() => Date.now());
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => { setF((x) => ({ ...x, [k]: e.target.value })); setError(""); };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name.trim()) return setError("Please add your name.");
    if (!validContact(f.contact)) return setError("Please add a phone number or email the office can reach you on.");
    if (!f.service) return setError("Choose your trade.");
    if (f.years === "" || Number(f.years) < 0 || Number(f.years) > 60) return setError("Add your years of experience (0 if you are just starting).");
    if (!f.area) return setError("Choose the area you are based in.");
    setState("sending"); setError("");
    const err = await postRequest({ kind: "application", name: f.name, contact: f.contact, service: f.service, years: Number(f.years), area: f.area, qualifications: f.qualifications, company: f.company, openedAt });
    if (err) { setError(err); setState("idle"); return; }
    track("pro_application_sent", { trade: f.service });
    setState("sent");
  }

  if (state === "sent") {
    return (
      <div role="status" className="rounded-card border border-border bg-card p-6 sm:p-8">
        <CheckCircle2 className="h-10 w-10 text-success" aria-hidden />
        <h3 className="mt-4 text-h3">Thank you, {f.name.trim().split(" ")[0]}. Your application is with the office.</h3>
        <p className="mt-2 max-w-[52ch] text-base leading-relaxed text-muted-foreground">We will contact you on {f.contact.trim()} to check your details and qualifications. You are listed on the website only once the office has verified you.</p>
      </div>
    );
  }
  return (
    <form onSubmit={submit} noValidate className="relative space-y-5 rounded-card border border-border bg-card p-5 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="jf-name" label="Full name"><input id="jf-name" autoComplete="name" maxLength={80} value={f.name} onChange={set("name")} className={controlH} /></Field>
        <Field id="jf-contact" label="Phone number or email"><input id="jf-contact" autoComplete="tel email" maxLength={120} value={f.contact} onChange={set("contact")} className={controlH} /></Field>
        <Field id="jf-trade" label="Your trade">
          <Select id="jf-trade" value={f.service} onChange={set("service")} className={controlH}><option value="">Choose…</option>{trades.map((t) => <option key={t.slug}>{t.name}</option>)}</Select>
        </Field>
        <Field id="jf-years" label="Years of experience"><input id="jf-years" type="number" inputMode="numeric" min={0} max={60} value={f.years} onChange={set("years")} className={controlH} /></Field>
      </div>
      <Field id="jf-area" label="Area you are based in">
        <Select id="jf-area" value={f.area} onChange={set("area")} className={controlH}><option value="">Choose…</option>{AREA_LIST.map((a) => <option key={a.slug}>{a.name}</option>)}</Select>
      </Field>
      <Field id="jf-quals" label="Qualifications and certificates" optional hint="For example: trade test grade, licence numbers, training courses. The office will ask to see the originals.">
        <textarea id="jf-quals" rows={3} maxLength={600} value={f.qualifications} onChange={set("qualifications")} className={`${control} py-3`} />
      </Field>
      <Honeypot value={f.company} onChange={(v) => setF((x) => ({ ...x, company: v }))} />
      {error && <p role="alert" className="text-[15px] font-medium text-destructive">{error}</p>}
      <Button type="submit" variant="accent" size="lg" disabled={state === "sending"}><Send className="h-5 w-5" aria-hidden />{state === "sending" ? "Sending…" : "Send my application"}</Button>
    </form>
  );
}

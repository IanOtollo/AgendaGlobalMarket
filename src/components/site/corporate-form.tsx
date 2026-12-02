"use client";
import { useState } from "react";
import { CheckCircle2, MessageCircle, Send } from "lucide-react";
import { Button } from "@/components/ds/button";
import { Select } from "@/components/ui/select";
import { waUrl } from "@/lib/contact";
import { track } from "@/lib/analytics";
import { Field, Honeypot, control, controlH, postRequest, validContact } from "./form-kit";

export const PROPERTY_TYPES = ["Apartment or estate management", "Embassy or diplomatic mission", "Corporate office", "Hotel or hospitality", "Commercial property", "School, hospital or other institution", "Other"] as const;
const SITES = ["1 property", "2 to 5 properties", "6 to 20 properties", "More than 20 properties"] as const;
const EMPTY = { organisation: "", propertyType: "", sites: "", message: "", name: "", contact: "", company: "" };

/** Corporate enquiry: who you are, what you manage, what you need. It goes to the office as a "corporate" request. */
export function CorporateForm({ phone: officePhone }: { phone: string }) {
  const [f, setF] = useState(EMPTY);
  const [openedAt] = useState(() => Date.now());
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => { setF((x) => ({ ...x, [k]: e.target.value })); setError(""); };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.organisation.trim()) return setError("Please add your organisation's name.");
    if (!f.message.trim()) return setError("Tell us what you need looked after.");
    if (!f.name.trim()) return setError("Please add your name.");
    if (!validContact(f.contact)) return setError("Please add a phone number or email the office can reach you on.");
    setState("sending"); setError("");
    const err = await postRequest({ kind: "corporate", name: f.name, contact: f.contact, organisation: f.organisation, propertyType: f.propertyType, sites: f.sites, message: f.message, company: f.company, openedAt });
    if (err) { setError(err); setState("idle"); return; }
    track("corporate_enquiry_sent", { type: f.propertyType || "unspecified" });
    setState("sent");
  }

  if (state === "sent") {
    return (
      <div role="status" className="rounded-card border border-border bg-card p-6 sm:p-8">
        <CheckCircle2 className="h-10 w-10 text-success" aria-hidden />
        <h3 className="mt-4 text-h3">Thank you, {f.name.trim().split(" ")[0]}.</h3>
        <p className="mt-2 max-w-[52ch] text-base leading-relaxed text-muted-foreground">Your enquiry has reached the office. We will contact you on {f.contact.trim()} to understand your properties and propose a maintenance arrangement.</p>
        <Button variant="secondary" className="mt-6" onClick={() => { setF(EMPTY); setState("idle"); }}>Send another enquiry</Button>
      </div>
    );
  }

  const wa = waUrl(officePhone, ["Hello, I would like to discuss a corporate maintenance arrangement.", f.organisation && `Organisation: ${f.organisation.trim()}`, f.propertyType && `Type: ${f.propertyType}`].filter(Boolean).join("\n"));
  return (
    <form onSubmit={submit} noValidate className="relative space-y-5 rounded-card border border-border bg-card p-5 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="co-org" label="Organisation"><input id="co-org" autoComplete="organization" maxLength={120} value={f.organisation} onChange={set("organisation")} className={controlH} /></Field>
        <Field id="co-type" label="Type of property" optional>
          <Select id="co-type" value={f.propertyType} onChange={set("propertyType")} className={controlH}><option value="">Choose…</option>{PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}</Select>
        </Field>
      </div>
      <Field id="co-sites" label="How many properties?" optional>
        <Select id="co-sites" value={f.sites} onChange={set("sites")} className={controlH}><option value="">Choose…</option>{SITES.map((t) => <option key={t}>{t}</option>)}</Select>
      </Field>
      <Field id="co-message" label="What do you need looked after?" hint="For example: monthly servicing for a 40-unit block, an annual contract for an office, deep cleaning before an event.">
        <textarea id="co-message" rows={4} maxLength={1500} value={f.message} onChange={set("message")} className={`${control} py-3`} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="co-name" label="Your name"><input id="co-name" autoComplete="name" maxLength={80} value={f.name} onChange={set("name")} className={controlH} /></Field>
        <Field id="co-contact" label="Phone number or email"><input id="co-contact" autoComplete="tel email" maxLength={120} value={f.contact} onChange={set("contact")} className={controlH} /></Field>
      </div>
      <Honeypot value={f.company} onChange={(v) => setF((x) => ({ ...x, company: v }))} />
      {error && <p role="alert" className="text-[15px] font-medium text-destructive">{error}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="accent" size="lg" disabled={state === "sending"}><Send className="h-5 w-5" aria-hidden />{state === "sending" ? "Sending…" : "Send corporate enquiry"}</Button>
        {wa && <a href={wa} target="_blank" rel="noreferrer noopener" onClick={() => track("whatsapp_clicked", { from: "corporate_form" })} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-border-strong bg-card px-6 text-base font-semibold transition hover:bg-muted"><MessageCircle className="h-5 w-5" aria-hidden />Discuss on WhatsApp</a>}
      </div>
    </form>
  );
}

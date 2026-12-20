"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarCheck, Inbox, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Pagination, usePaged } from "@/components/ui/pagination";
import { PageHeader } from "@/components/layout/admin-shell";
import { useConfirm } from "@/components/ui/confirm";
import { useToast } from "@/components/ui/toast";
import { cn, digits, fmtDate } from "@/lib/utils";
import type { Request, RequestKind } from "@/lib/types";

const TABS = [["new", "New"], ["converted", "Work order created"], ["dismissed", "Dismissed"]] as const;

const KIND_LABEL: Record<RequestKind, string> = { enquiry: "Enquiry", quote: "Quotation", booking: "Booking", corporate: "Corporate", application: "Professional application" };
const KIND_FILTERS: [RequestKind | "all", string][] = [["all", "All"], ["quote", "Quotations"], ["booking", "Bookings"], ["corporate", "Corporate"], ["application", "Professional applications"], ["enquiry", "Enquiries"]];
const kindOf = (r: Request): RequestKind => r.kind ?? "enquiry";

const ago = (iso: string) => {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h} h ago` : fmtDate(iso.slice(0, 10));
};

export default function Requests() {
  const router = useRouter();
  const confirm = useConfirm();
  const toast = useToast();
  const { requests, workOrders, convertRequest, updateRequest } = useStore();
  const [tab, setTab] = useState<Request["status"]>("new");
  const [kind, setKind] = useState<RequestKind | "all">("all");
  const count = (s: Request["status"]) => requests.filter((r) => r.status === s).length;
  const rows = requests.filter((r) => r.status === tab && (kind === "all" || kindOf(r) === kind));
  const paged = usePaged(rows, 10, `${tab}:${kind}`);

  const link = "inline-flex min-h-9 items-center gap-1.5 rounded-md border border-border px-3 text-sm font-medium transition hover:bg-muted";

  return (
    <>
      <PageHeader title="Requests" subtitle="Quotation requests, bookings, corporate enquiries, pro applications and messages from the website." />

      <div className="rounded-lg border border-border bg-card">
        <div role="tablist" className="flex flex-wrap gap-x-5 border-b border-border px-4 pt-3">
          {TABS.map(([s, l]) => (
            <button key={s} role="tab" aria-selected={tab === s} onClick={() => setTab(s)}
              className={cn("-mb-px border-b-2 px-1 pb-3 text-sm font-medium transition", tab === s ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}>
              {l} <span className="ml-1 text-xs text-muted-foreground">{count(s)}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 border-b border-border px-4 py-3" role="group" aria-label="Filter by type">
          {KIND_FILTERS.map(([k, l]) => {
            const n = requests.filter((r) => r.status === tab && (k === "all" || kindOf(r) === k)).length;
            return <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={cn("rounded-full border px-3 py-1 text-xs font-medium transition", kind === k ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:bg-muted")}>{l} {n}</button>;
          })}
        </div>

        {rows.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <Inbox className="h-8 w-8 text-muted-foreground" aria-hidden />
            <p className="mt-3 font-medium">{tab === "new" ? "No new requests" : tab === "converted" ? "Nothing converted yet" : "Nothing dismissed"}</p>
            {tab === "new" && <p className="mt-1 max-w-sm text-sm text-muted-foreground">When someone sends the contact form on the website, it appears here straight away.</p>}
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {paged.items.map((r) => {
              const wo = workOrders.find((w) => w.requestId === r.id);
              return (
                <li key={r.id} className="px-5 py-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-base font-semibold">{r.name}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                        <span>{ago(r.createdAt)}</span>
                        <span className={cn("rounded-md px-2 py-0.5 font-semibold", kindOf(r) === "enquiry" ? "bg-muted text-foreground" : "bg-brand text-on-accent")}>{KIND_LABEL[kindOf(r)]}</span>
                        {r.category && <span className="rounded-md bg-muted px-2 py-0.5 font-medium text-foreground">{r.category}</span>}
                        {r.address && <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" aria-hidden />{r.address}</span>}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {r.phone && <a href={`tel:${r.phone}`} className={link}><Phone className="h-4 w-4" aria-hidden /> {r.phone}</a>}
                      {r.phone && <a href={`https://wa.me/${digits(r.phone)}`} target="_blank" rel="noreferrer noopener" className={link}><MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp</a>}
                      {r.email && <a href={`mailto:${r.email}`} className={link}><Mail className="h-4 w-4" aria-hidden /> {r.email}</a>}
                    </div>
                  </div>
                  {(r.organisation || r.propertyType || r.sites || r.preferredDate || r.years != null) && (
                    <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                      {r.organisation && <div className="flex gap-1.5"><dt className="text-muted-foreground">Organisation</dt><dd className="font-medium">{r.organisation}</dd></div>}
                      {r.propertyType && <div className="flex gap-1.5"><dt className="text-muted-foreground">Type</dt><dd className="font-medium">{r.propertyType}</dd></div>}
                      {r.sites && <div className="flex gap-1.5"><dt className="text-muted-foreground">Properties</dt><dd className="font-medium">{r.sites}</dd></div>}
                      {r.years != null && <div className="flex gap-1.5"><dt className="text-muted-foreground">Experience</dt><dd className="font-medium">{r.years} yrs</dd></div>}
                      {r.preferredDate && <div className="flex items-center gap-1.5"><CalendarCheck className="h-4 w-4 text-muted-foreground" aria-hidden /><dt className="sr-only">Preferred visit</dt><dd className="font-medium">{fmtDate(r.preferredDate)}{r.preferredTime ? ` from ${r.preferredTime}` : ""}</dd></div>}
                    </dl>
                  )}
                  {r.qualifications && <p className="mt-2 max-w-[70ch] text-sm"><span className="text-muted-foreground">Qualifications: </span>{r.qualifications}</p>}
                  {r.description && <p className="mt-3 max-w-[70ch] whitespace-pre-line text-[15px] leading-relaxed">{r.description}</p>}

                  {r.photos?.length ? (
                    <ul className="mt-3 flex flex-wrap gap-2" aria-label="Photos from the customer">
                      {r.photos.map((u, i) => (
                        <li key={u}><a href={u} target="_blank" rel="noreferrer noopener" className="block h-20 w-20 overflow-hidden rounded-md border border-border">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={u} alt={`Customer photo ${i + 1}`} className="h-full w-full object-cover" /></a></li>
                      ))}
                    </ul>
                  ) : null}

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {r.status === "new" && (
                      <>
                        {kindOf(r) === "application"
                          ? <Button size="sm" onClick={() => { updateRequest(r.id, { status: "converted" }); toast("success", "Marked as handled", `${r.name}. Add them under Team to vet them.`); router.push("/admin/team"); }}>Add to team</Button>
                          : <Button size="sm" onClick={() => { convertRequest(r.id); toast("success", "Work order created", r.name); router.push("/admin/work-orders"); }}>{kindOf(r) === "quote" || kindOf(r) === "booking" ? "Create work order and quote" : "Create work order"}</Button>}
                        <Button size="sm" variant="secondary" onClick={async () => {
                          if (!(await confirm({ title: "Dismiss this request?", body: `${r.name}'s message moves to Dismissed. You can restore it later.`, confirmLabel: "Dismiss" }))) return;
                          updateRequest(r.id, { status: "dismissed" }); toast("success", "Request dismissed", r.name);
                        }}>Dismiss</Button>
                      </>
                    )}
                    {r.status === "dismissed" && <Button size="sm" variant="secondary" onClick={() => { updateRequest(r.id, { status: "new" }); toast("success", "Request restored", r.name); }}>Restore</Button>}
                    {r.status === "converted" && (wo
                      ? <Link href={`/admin/work-orders/${wo.id}`} className="text-sm font-medium underline-offset-4 hover:underline">Open {wo.no}</Link>
                      : <span className="text-sm text-muted-foreground">A work order was created from this request.</span>)}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <Pagination {...paged} />
      </div>
    </>
  );
}

import { getDb, applyChanges } from "./db";
import { isWorking } from "@/lib/team";
import { uid } from "@/lib/utils";
import { activity } from "@/lib/activity";
import type { LineItem, Provider, WorkOrder } from "@/lib/types";

// Everything a signed-in pro can see or change goes through this file. Rules:
//   - only jobs assigned to them, and only while they are still employed;
//   - they see the customer's name, address and phone for those jobs (they need them to do the work) and nothing about
//     other pros, other jobs, quotes, payments, ratings or the rest of the database;
//   - they can: start a scheduled job, tick its tasks, write notes, add or change THEIR OWN service/part lines, and mark
//     the job complete. Nothing else, and there is no delete. After completing, the job is locked until the admin reopens it.
// Every field is copied by name (no spreading), so a new private field can never leak by accident.

export type ProJob = {
  id: string; no: string; title: string; description: string; category: string; type?: string; priority: string; status: string;
  date?: string; time?: string; duration?: number; area?: string;
  customer: { name: string; phone: string; address: string };
  tasks: { id: string; title: string; done: boolean }[];
  items: { id: string; kind: "service" | "part"; description: string; qty: number; unitPrice: number; mine: boolean }[];
  total: number; quote?: number; proNotes: string; submitted: boolean; reviewed: boolean; locked: boolean; canStart: boolean; canEdit: boolean;
};
export type ProView = { me: { name: string; category: string; slug: string }; jobs: ProJob[] };

async function load(pid: string) {
  const db = await getDb();
  const me = db.providers.find((p) => p.id === pid);
  // A pro who has resigned or been let go, or whose login was switched off, is signed out on the next request.
  if (!me || !isWorking(me) || !me.loginId) return null;
  return { db, me };
}

const lineTotal = (i: { qty: number; unitPrice: number }) => i.qty * i.unitPrice;

function toJob(wo: WorkOrder, db: { customers: { id: string; name: string; phone: string; address: string }[] }): ProJob {
  const c = db.customers.find((x) => x.id === wo.customerId);
  const items = (wo.items ?? []).map((i) => ({ id: i.id, kind: (i.kind ?? "service") as "service" | "part", description: i.description, qty: i.qty, unitPrice: i.unitPrice, mine: i.by === "pro" }));
  const locked = wo.status === "completed" || wo.status === "cancelled";
  return {
    id: wo.id, no: wo.no, title: wo.title, description: wo.description, category: wo.category, type: wo.type, priority: wo.priority, status: wo.status,
    date: wo.date, time: wo.time, duration: wo.duration, area: wo.area,
    customer: { name: c?.name ?? "", phone: c?.phone ?? "", address: c?.address ?? "" },
    tasks: (wo.tasks ?? []).map((t) => ({ id: t.id, title: t.title, done: t.done })),
    items, total: items.reduce((s, i) => s + lineTotal(i), 0), quote: typeof wo.price === "number" && wo.price > 0 ? wo.price : undefined,
    proNotes: wo.proNotes ?? "", submitted: !!wo.proSubmittedAt, reviewed: !!wo.reviewedAt, locked,
    canStart: wo.status === "scheduled", canEdit: wo.status === "in_progress",
  };
}

export async function proView(pid: string): Promise<ProView | null> {
  const ctx = await load(pid);
  if (!ctx) return null;
  const jobs = ctx.db.workOrders.filter((w) => w.providerId === pid && w.status !== "cancelled" && w.status !== "new")
    .sort((a, b) => (a.date ?? "9999").localeCompare(b.date ?? "9999") || (a.time ?? "").localeCompare(b.time ?? ""))
    .map((w) => toJob(w, ctx.db));
  return { me: { name: ctx.me.name, category: ctx.me.category, slug: ctx.me.slug || ctx.me.id }, jobs };
}

// ---------- validation ----------
const clean = (s: unknown, max: number) => (typeof s === "string" ? s.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max) : "");
const num = (v: unknown, min: number, max: number) => (typeof v === "number" && Number.isFinite(v) && v >= min && v <= max ? Math.round(v * 100) / 100 : null);
const ID = /^[A-Za-z0-9_-]{1,40}$/;

function cleanItems(raw: unknown): LineItem[] | string {
  if (!Array.isArray(raw)) return "Invalid charges";
  if (raw.length > 40) return "Too many lines (maximum 40)";
  const out: LineItem[] = [];
  const seen = new Set<string>();
  for (const r of raw as Record<string, unknown>[]) {
    const description = clean(r?.description, 120);
    const kind = r?.kind === "part" ? "part" : r?.kind === "service" ? "service" : null;
    const qty = num(r?.qty, 0.01, 1000), unitPrice = num(r?.unitPrice, 0, 10_000_000);
    if (!description) return "Every line needs a description";
    if (!kind) return "Every line must be a service or a part";
    if (qty === null) return "Quantity must be between 0.01 and 1000";
    if (unitPrice === null) return "Price must be between 0 and 10,000,000";
    let id = typeof r.id === "string" && ID.test(r.id) ? r.id : uid("li");
    while (seen.has(id)) id = uid("li");
    seen.add(id);
    out.push({ id, kind, description, qty, unitPrice, by: "pro" });
  }
  return out;
}

export type ProAction =
  | { action: "start" }
  | { action: "save"; items?: unknown; proNotes?: unknown; taskDone?: unknown }
  | { action: "complete"; items?: unknown; proNotes?: unknown; taskDone?: unknown };

/** Returns the updated job, or { error, status }. */
export async function proAct(pid: string, id: string, body: ProAction): Promise<ProJob | { error: string; status: number }> {
  const ctx = await load(pid);
  if (!ctx) return { error: "Unauthorized", status: 401 };
  const wo = ctx.db.workOrders.find((w) => w.id === id && w.providerId === pid && w.status !== "cancelled");
  if (!wo) return { error: "Job not found", status: 404 };
  const me: Provider = ctx.me;
  const next: WorkOrder = { ...wo };
  const log = (text: string) => { next.activity = [...(wo.activity ?? []), activity(text)]; };

  if (body.action === "start") {
    if (wo.status !== "scheduled") return { error: wo.status === "in_progress" ? "This job has already been started." : "This job cannot be started yet.", status: 409 };
    next.status = "in_progress";
    log(`Started by ${me.name}`);
  } else if (body.action === "save" || body.action === "complete") {
    if (wo.status !== "in_progress") return { error: wo.status === "completed" ? "This job is complete and locked. Ask the office to reopen it." : "Start the job first.", status: 409 };
    if (body.proNotes !== undefined) next.proNotes = clean(body.proNotes, 1000);
    if (body.items !== undefined) {
      const mine = cleanItems(body.items);
      if (typeof mine === "string") return { error: mine, status: 400 };
      // Lines the office added stay exactly as they are; only the pro's own lines are replaced.
      next.items = [...(wo.items ?? []).filter((i) => i.by !== "pro"), ...mine];
    }
    if (body.taskDone !== undefined) {
      if (!Array.isArray(body.taskDone) || body.taskDone.some((x) => typeof x !== "string")) return { error: "Invalid tasks", status: 400 };
      const done = new Set(body.taskDone as string[]);
      next.tasks = (wo.tasks ?? []).map((t) => ({ ...t, done: done.has(t.id) }));
    }
    if (body.action === "complete") {
      if ((next.tasks ?? []).some((t) => !t.done)) return { error: "Tick off every service task before completing.", status: 400 };
      if (!(next.items ?? []).some((i) => i.by === "pro" && i.kind === "service")) return { error: "Add your service charge (labour) before completing.", status: 400 };
      next.status = "completed";
      next.proSubmittedAt = new Date().toISOString();
      next.reviewedAt = undefined;
      log(`Completed by ${me.name}. Waiting for the office to review the charges.`);
    }
  } else return { error: "Unknown action", status: 400 };

  // Read just before writing, so the office's own edits made a moment ago are not lost.
  await applyChanges({ upserts: [{ coll: "workOrders", rid: wo.id, data: next as unknown as Record<string, unknown> }] }, `pro:${pid}`);
  return toJob(next, ctx.db);
}

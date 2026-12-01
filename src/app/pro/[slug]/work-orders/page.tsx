"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { ClipboardList, Search } from "lucide-react";
import { cn, ease, today } from "@/lib/utils";
import { useProJobs } from "@/components/pro/use-pro";
import { JobCard } from "@/components/pro/job-card";
import { ProListSkeleton } from "@/components/pro/skeletons";
import type { ProJob } from "@/server/pro";

const FILTERS = [["active", "Active"], ["done", "Completed"], ["all", "All"]] as const;
type F = (typeof FILTERS)[number][0];

function Group({ title, hint, jobs, base, totals }: { title: string; hint?: string; jobs: ProJob[]; base: string; totals?: boolean }) {
  if (!jobs.length) return null;
  return (
    <section>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <div><h2 className="text-base font-semibold">{title}</h2>{hint && <p className="text-sm text-muted-foreground">{hint}</p>}</div>
        <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold tabular-nums">{jobs.length}</span>
      </div>
      <div className="space-y-3">{jobs.map((j, i) => (
        <motion.div key={j.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease, delay: Math.min(i, 6) * 0.05 }}>
          <JobCard job={j} base={base} showTotal={totals} />
        </motion.div>
      ))}</div>
    </section>
  );
}

export default function ProWorkOrders() {
  const { data, error } = useProJobs();
  const [filter, setFilter] = useState<F>("active");
  const [q, setQ] = useState("");
  if (!data) return error ? <p role="alert" className="py-20 text-center text-sm text-destructive">{error}</p> : <ProListSkeleton />;

  const base = `/pro/${data.me.slug}`, t = today();
  const term = q.trim().toLowerCase();
  const match = (j: ProJob) => !term || [j.no, j.title, j.customer.name, j.customer.address, j.category].some((s) => s.toLowerCase().includes(term));
  const active = data.jobs.filter((j) => j.status === "scheduled" || j.status === "in_progress");
  const done = data.jobs.filter((j) => j.status === "completed").sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  const counts: Record<F, number> = { active: active.length, done: done.length, all: data.jobs.length };

  const now = active.filter((j) => j.status === "in_progress" && match(j));
  const todays = active.filter((j) => j.status === "scheduled" && j.date === t && match(j));
  const overdue = active.filter((j) => j.status === "scheduled" && !!j.date && j.date < t && match(j));
  const upcoming = active.filter((j) => j.status === "scheduled" && (!j.date || j.date > t) && match(j));
  const doneShown = done.filter(match);

  return (
    <>
      <div className="bg-primary pb-6 text-primary-foreground">
        <div className="mx-auto max-w-3xl px-4 pt-3">
          <h1 className="text-2xl font-semibold tracking-tight">Work orders</h1>
          <p className="mt-1 text-sm text-primary-foreground/70">Every job assigned to you. Open one to start it, add your charges and finish it.</p>
          <label className="relative mt-4 block">
            <span className="sr-only">Search work orders</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by customer, job or number" className="w-full rounded-xl border-0 bg-card py-3 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground" />
          </label>
        </div>
      </div>

      <main className="mx-auto max-w-3xl px-4 pb-28 lg:pb-16">
        <div role="tablist" className="sticky top-0 z-10 -mx-4 bg-background/90 px-4 py-3 backdrop-blur-md">
          <div className="grid grid-cols-3 rounded-2xl bg-muted p-1">
            {FILTERS.map(([k, label]) => (
              <button key={k} role="tab" aria-selected={filter === k} onClick={() => setFilter(k)}
                className={cn("rounded-xl px-2 py-2.5 text-sm font-semibold transition", filter === k ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
                {label} <span className="ml-0.5 tabular-nums text-muted-foreground">{counts[k]}</span>
              </button>
            ))}
          </div>
        </div>
        {error && <p role="alert" className="mb-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}

        <div className="mt-2 space-y-8">
          {filter !== "done" && (
            <>
              <Group title="In progress" hint="Add your charges and finish the job." jobs={now} base={base} totals />
              <Group title="Today" jobs={todays} base={base} />
              <Group title="Needs starting" hint="Scheduled for an earlier day." jobs={overdue} base={base} />
              <Group title="Upcoming" jobs={upcoming} base={base} />
            </>
          )}
          {filter !== "active" && <Group title="Completed" hint="Totals include your service charges and parts." jobs={doneShown} base={base} totals />}
          {!(filter === "done" ? doneShown.length : filter === "active" ? now.length + todays.length + overdue.length + upcoming.length : now.length + todays.length + overdue.length + upcoming.length + doneShown.length) && (
            <div className="rounded-card border border-dashed border-border-strong/40 bg-card px-6 py-14 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted"><ClipboardList className="h-5 w-5 text-muted-foreground" aria-hidden /></span>
              <p className="mt-4 font-semibold">{term ? "No work orders match your search" : filter === "done" ? "No completed jobs yet" : "Nothing assigned right now"}</p>
              <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">{term ? "Try a different name or number." : "New jobs from the office appear here."}</p>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CalendarClock, CheckCircle2, ClipboardCheck, Hammer, Star, Wallet } from "lucide-react";
import { cn, ease, money, today } from "@/lib/utils";
import { useProJobs, useProProfile } from "@/components/pro/use-pro";
import { JobCard } from "@/components/pro/job-card";
import { ProDashboardSkeleton } from "@/components/pro/skeletons";

const greeting = () => { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"; };
const rise = (delay = 0) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, ease, delay } });

function Tile({ icon: Icon, value, label, hot, href }: { icon: typeof Hammer; value: number; label: string; hot?: boolean; href: string }) {
  return (
    <Link href={href} className="rounded-2xl border border-border bg-card p-3.5 shadow-hover transition active:scale-[0.98]">
      <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl", hot && value > 0 ? "bg-brand text-on-accent" : "bg-muted text-foreground")}><Icon className="h-4 w-4" aria-hidden /></span>
      <p className="mt-3 text-2xl font-semibold leading-none tabular-nums">{value}</p>
      <p className="mt-1 text-xs font-medium text-muted-foreground">{label}</p>
    </Link>
  );
}

export default function ProDashboard() {
  const { data, error } = useProJobs();
  const { profile } = useProProfile();
  if (!data) return error ? <p role="alert" className="py-20 text-center text-sm text-destructive">{error}</p> : <ProDashboardSkeleton />;

  const base = `/pro/${data.me.slug}`;
  const t = today(), month = t.slice(0, 7);
  const open = data.jobs.filter((j) => j.status === "scheduled" || j.status === "in_progress");
  const now = open.filter((j) => j.status === "in_progress");
  const todays = open.filter((j) => j.status === "scheduled" && j.date === t);
  const overdue = open.filter((j) => j.status === "scheduled" && !!j.date && j.date < t);
  const upcoming = open.filter((j) => j.status === "scheduled" && (!j.date || j.date > t));
  const waiting = data.jobs.filter((j) => j.status === "completed" && j.submitted && !j.reviewed);
  const monthDone = data.jobs.filter((j) => j.status === "completed" && (j.date ?? "").startsWith(month));
  const monthTotal = monthDone.reduce((s, j) => s + j.total, 0);
  const next = now[0] ?? todays[0] ?? overdue[0] ?? upcoming[0];
  const later = [...todays, ...overdue, ...upcoming].filter((j) => j.id !== next?.id).slice(0, 3);

  return (
    <>
      {/* Header band: continues the navy top bar; the counters overlap its lower edge. */}
      <div className="bg-primary pb-16 text-primary-foreground">
        <div className="mx-auto max-w-3xl px-4 pt-3">
          <p className="text-sm text-primary-foreground/70">{greeting()}</p>
          <h1 className="text-2xl font-semibold tracking-tight">{data.me.name.split(" ")[0]}</h1>
          <p className="mt-1 text-sm text-primary-foreground/70">
            {now.length ? `${now.length} job${now.length === 1 ? "" : "s"} in progress` : todays.length ? `${todays.length} job${todays.length === 1 ? "" : "s"} scheduled today` : "No jobs scheduled today"}
          </p>
        </div>
      </div>

      <main className="mx-auto -mt-10 max-w-3xl space-y-8 px-4 pb-28 lg:pb-16">
        <motion.div {...rise()} className="grid grid-cols-3 gap-3">
          <Tile icon={Hammer} value={now.length} label="In progress" hot href={`${base}/work-orders`} />
          <Tile icon={CalendarClock} value={todays.length + overdue.length} label="To start" href={`${base}/work-orders`} />
          <Tile icon={ClipboardCheck} value={waiting.length} label="With the office" href={`${base}/work-orders`} />
        </motion.div>
        {error && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}

        {next ? (
          <motion.section {...rise(0.06)}>
            <h2 className="mb-3 text-base font-semibold">{next.status === "in_progress" ? "Continue where you left off" : "Up next"}</h2>
            <JobCard job={next} base={base} featured />
          </motion.section>
        ) : (
          <motion.section {...rise(0.06)} className="rounded-card border border-dashed border-border-strong/40 bg-card px-6 py-12 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted"><CheckCircle2 className="h-5 w-5 text-muted-foreground" aria-hidden /></span>
            <p className="mt-4 font-semibold">You are all caught up</p>
            <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">When the office schedules a job for you it shows up here.</p>
          </motion.section>
        )}

        <motion.section {...rise(0.12)} className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-card border border-border bg-card p-5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted"><Wallet className="h-4 w-4" aria-hidden /></span>
            <p className="mt-3 text-sm text-muted-foreground">Charged this month</p>
            <p className="mt-0.5 text-2xl font-semibold tabular-nums">{money(monthTotal)}</p>
            <p className="mt-1 text-xs text-muted-foreground">{monthDone.length} completed job{monthDone.length === 1 ? "" : "s"} · your service charges and parts</p>
          </div>
          <Link href={`${base}/profile`} className="rounded-card border border-border bg-card p-5 transition hover:shadow-hover">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted"><Star className="h-4 w-4" aria-hidden /></span>
            <p className="mt-3 text-sm text-muted-foreground">Your customer rating</p>
            {profile && profile.rating.count > 0 ? (
              <>
                <p className="mt-0.5 text-2xl font-semibold tabular-nums">{profile.rating.avg.toFixed(1)} <span className="text-base font-normal text-muted-foreground">/ 5</span></p>
                <p className="mt-1 text-xs text-muted-foreground">From {profile.rating.count} review{profile.rating.count === 1 ? "" : "s"} · see them in your profile</p>
              </>
            ) : <p className="mt-1 text-sm text-muted-foreground">{profile ? "No ratings yet. Customers rate you after a completed job." : "Loading…"}</p>}
          </Link>
        </motion.section>

        {later.length > 0 && (
          <motion.section {...rise(0.18)}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold">Coming up</h2>
              <Link href={`${base}/work-orders`} className="inline-flex items-center gap-1 text-sm font-medium underline-offset-4 hover:underline">All work orders <ArrowRight className="h-4 w-4" aria-hidden /></Link>
            </div>
            <div className="space-y-3">{later.map((j) => <JobCard key={j.id} job={j} base={base} />)}</div>
          </motion.section>
        )}
      </main>
    </>
  );
}

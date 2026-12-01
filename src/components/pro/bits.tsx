import { Check } from "lucide-react";
import { cn, today } from "@/lib/utils";
import type { ProJob } from "@/server/pro";

// Small shared pieces of the pro portal. Palette: navy ink, yellow fills with navy text, success/warning only for state.

export const STATUS: Record<string, { label: string; cls: string }> = {
  scheduled: { label: "Scheduled", cls: "bg-muted text-foreground" },
  in_progress: { label: "In progress", cls: "bg-brand text-on-accent" },
  completed: { label: "Completed", cls: "bg-success/10 text-success-text" },
};

export function StatusPill({ status, className }: { status: string; className?: string }) {
  const s = STATUS[status] ?? { label: status, cls: "bg-muted text-foreground" };
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold", s.cls, className)}>{s.label}</span>;
}

export const reviewLabel = (j: ProJob) => (j.status !== "completed" ? null : j.reviewed ? "Approved by the office" : j.submitted ? "Waiting for the office to review" : null);

const parse = (d: string) => new Date(`${d}T12:00:00`);

/** A calendar tile: weekday, day number and month. Today is filled navy. */
export function DateChip({ date, className }: { date?: string; className?: string }) {
  if (!date) {
    return <div className={cn("flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-muted text-center text-[11px] font-medium leading-tight text-muted-foreground", className)}>No<br />date</div>;
  }
  const d = parse(date), isToday = date === today();
  return (
    <div className={cn("flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-xl text-center", isToday ? "bg-primary text-primary-foreground" : "bg-muted text-foreground", className)}>
      <span className="text-[11px] font-semibold uppercase tracking-wide opacity-70">{isToday ? "Today" : d.toLocaleDateString("en-GB", { weekday: "short" })}</span>
      <span className="text-xl font-semibold leading-none tabular-nums">{d.getDate()}</span>
      <span className="text-[11px] font-medium uppercase opacity-70">{d.toLocaleDateString("en-GB", { month: "short" })}</span>
    </div>
  );
}

/** Scheduled, then in progress, then completed. */
export function Stepper({ status }: { status: string }) {
  const steps = ["Scheduled", "In progress", "Completed"];
  const at = status === "completed" ? 2 : status === "in_progress" ? 1 : 0;
  return (
    <ol className="flex items-center" aria-label="Job progress">
      {steps.map((label, i) => (
        <li key={label} className={cn("flex items-center", i < steps.length - 1 && "flex-1")}>
          <span className="flex flex-col items-center gap-1.5">
            <span className={cn("flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold",
              i < at || (i === 2 && at === 2) ? "bg-brand text-on-accent" : i === at ? "bg-primary-foreground text-primary" : "bg-primary-foreground/15 text-primary-foreground/70")}>
              {i < at || (i === 2 && at === 2) ? <Check className="h-4 w-4" aria-hidden /> : i + 1}
            </span>
            <span className={cn("text-[11px] font-medium", i <= at ? "text-primary-foreground" : "text-primary-foreground/60")}>{label}</span>
          </span>
          {i < steps.length - 1 && <span className={cn("mx-2 mb-5 h-0.5 flex-1 rounded-full", i < at ? "bg-brand" : "bg-primary-foreground/20")} aria-hidden />}
        </li>
      ))}
    </ol>
  );
}

export const mapsUrl = (address: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
export const telOf = (phone: string) => phone.replace(/[^\d+]/g, "");

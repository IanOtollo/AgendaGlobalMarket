import Link from "next/link";
import { ChevronRight, MapPin, Navigation, Phone } from "lucide-react";
import { cn, money } from "@/lib/utils";
import { slot } from "@/lib/schedule";
import { DateChip, StatusPill, mapsUrl, reviewLabel, telOf } from "./bits";
import type { ProJob } from "@/server/pro";
import type { WorkOrder } from "@/lib/types";

const action = "inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-medium transition hover:bg-muted active:scale-[0.98]";

export function JobCard({ job, base, showTotal, featured }: { job: ProJob; base: string; showTotal?: boolean; featured?: boolean }) {
  const time = job.date && job.time ? slot(job as unknown as WorkOrder) : job.date ? "Time not set" : "Not scheduled yet";
  const review = reviewLabel(job);
  const tel = telOf(job.customer.phone);
  const live = job.status === "scheduled" || job.status === "in_progress";
  return (
    <article className={cn("overflow-hidden rounded-card border bg-card transition hover:shadow-hover", featured ? "border-primary/30 shadow-hover" : "border-border")}>
      <Link href={`${base}/jobs/${job.id}`} className="flex items-start gap-4 p-4">
        <DateChip date={job.date} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <StatusPill status={job.status} />
            {job.priority === "urgent" && <span className="rounded-full bg-destructive/10 px-2.5 py-1 text-xs font-semibold text-destructive">Urgent</span>}
            <span className="text-xs tabular-nums text-muted-foreground">{job.no}</span>
          </div>
          <h3 className="mt-2 break-words text-base font-semibold leading-snug">{job.title}</h3>
          <p className="mt-0.5 break-words text-sm text-muted-foreground">{job.customer.name || "Customer"} · {time}</p>
          {job.customer.address && <p className="mt-1 flex items-start gap-1.5 break-words text-sm text-muted-foreground"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />{job.customer.address}</p>}
          {(showTotal || review) && (
            <p className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              {showTotal && <span className="font-semibold tabular-nums">{job.total ? money(job.total) : "No charges yet"}</span>}
              {review && <span className="text-muted-foreground">{review}</span>}
            </p>
          )}
        </div>
        <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
      </Link>
      {live && (tel || job.customer.address) && (
        <div className="flex gap-2 border-t border-border/70 bg-muted/30 p-3">
          {tel && <a href={`tel:${tel}`} className={action}><Phone className="h-4 w-4" aria-hidden /> Call</a>}
          {job.customer.address && <a href={mapsUrl(job.customer.address)} target="_blank" rel="noopener noreferrer" className={action}><Navigation className="h-4 w-4" aria-hidden /> Directions</a>}
        </div>
      )}
    </article>
  );
}

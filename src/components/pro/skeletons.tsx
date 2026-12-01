import { Skeleton, SkeletonLines } from "@/components/ui/skeleton";

// Skeletons for the pro portal: each has the same shape as the screen it stands in for (navy header band, cards, lists), so the
// page does not jump when the real content arrives. The navy band uses a lighter block (on navy, grey would be invisible).
const onNavy = "bg-primary-foreground/15";
const card = "rounded-card border border-border bg-card";

function Band({ children, tall }: { children: React.ReactNode; tall?: boolean }) {
  return <div className={`bg-primary text-primary-foreground ${tall ? "pb-16" : "pb-8"}`}><div className="mx-auto max-w-3xl px-4 pt-3">{children}</div></div>;
}

export function JobCardSkeleton() {
  return (
    <div aria-hidden className={`${card} overflow-hidden`}>
      <div className="flex items-start gap-4 p-4">
        <Skeleton className="h-16 w-14 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex gap-2"><Skeleton className="h-6 w-24 rounded-full" /><Skeleton className="h-6 w-16 rounded-full" /></div>
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-3.5 w-1/2" />
          <Skeleton className="h-3.5 w-2/3" />
        </div>
      </div>
      <div className="flex gap-2 border-t border-border/70 bg-muted/30 p-3"><Skeleton className="h-10 flex-1 rounded-xl" /><Skeleton className="h-10 flex-1 rounded-xl" /></div>
    </div>
  );
}

export function ProDashboardSkeleton() {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Loading your dashboard</span>
      <Band tall>
        <Skeleton className={`h-4 w-24 ${onNavy}`} />
        <Skeleton className={`mt-2 h-7 w-40 ${onNavy}`} />
        <Skeleton className={`mt-3 h-4 w-48 ${onNavy}`} />
      </Band>
      <main className="mx-auto -mt-10 max-w-3xl space-y-8 px-4 pb-28 lg:pb-16">
        <div className="grid grid-cols-3 gap-3">
          {[0, 1, 2].map((i) => <div key={i} className="rounded-2xl border border-border bg-card p-3.5 shadow-hover"><Skeleton className="h-9 w-9 rounded-xl" /><Skeleton className="mt-3 h-6 w-8" /><Skeleton className="mt-2 h-3 w-16" /></div>)}
        </div>
        <section><Skeleton className="mb-3 h-5 w-40" /><JobCardSkeleton /></section>
        <div className="grid gap-3 sm:grid-cols-2">
          {[0, 1].map((i) => <div key={i} className={`${card} p-5`}><Skeleton className="h-9 w-9 rounded-xl" /><Skeleton className="mt-3 h-4 w-32" /><Skeleton className="mt-2 h-7 w-28" /><Skeleton className="mt-2 h-3 w-44" /></div>)}
        </div>
      </main>
    </div>
  );
}

export function ProListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Loading your work orders</span>
      <Band>
        <Skeleton className={`h-7 w-40 ${onNavy}`} />
        <Skeleton className={`mt-3 h-4 w-3/4 max-w-sm ${onNavy}`} />
        <Skeleton className="mt-4 h-12 w-full rounded-xl bg-primary-foreground/85" />
      </Band>
      <main className="mx-auto max-w-3xl px-4 pb-28 lg:pb-16">
        <div className="py-3"><Skeleton className="h-12 w-full rounded-2xl" /></div>
        <div className="mt-2 space-y-3">{Array.from({ length: rows }, (_, i) => <JobCardSkeleton key={i} />)}</div>
      </main>
    </div>
  );
}

export function ProProfileSkeleton() {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Loading your profile</span>
      <div className="bg-primary pb-20 text-primary-foreground">
        <div className="mx-auto flex max-w-3xl flex-col items-center px-4 pt-4">
          <Skeleton className={`h-28 w-28 rounded-full ${onNavy}`} />
          <Skeleton className={`mt-4 h-7 w-44 ${onNavy}`} />
          <Skeleton className={`mt-2 h-4 w-56 ${onNavy}`} />
        </div>
      </div>
      <main className="mx-auto -mt-12 max-w-3xl space-y-4 px-4 pb-28 lg:pb-16">
        <div className={`${card} grid grid-cols-3 divide-x divide-border`}>{[0, 1, 2].map((i) => <div key={i} className="flex flex-col items-center gap-2 px-3 py-4"><Skeleton className="h-6 w-10" /><Skeleton className="h-3 w-16" /></div>)}</div>
        <div className={`${card} p-5`}>
          <Skeleton className="h-5 w-44" />
          <div className="mt-4 flex items-center gap-5"><div className="space-y-2"><Skeleton className="h-10 w-16" /><Skeleton className="h-3 w-20" /></div><div className="flex-1 space-y-2">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-2" />)}</div></div>
        </div>
        <div className={`${card} space-y-4 p-5`}><Skeleton className="h-5 w-28" /><Skeleton className="h-24 w-full rounded-lg" /><div className="grid grid-cols-3 gap-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-11 rounded-xl" />)}</div><SkeletonLines lines={2} /></div>
      </main>
    </div>
  );
}

export function ProJobSkeleton() {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Loading the job</span>
      <Band tall>
        <Skeleton className={`h-5 w-28 ${onNavy}`} />
        <div className="mt-3 flex gap-2"><Skeleton className={`h-6 w-24 rounded-full ${onNavy}`} /><Skeleton className={`h-6 w-20 rounded-full ${onNavy}`} /></div>
        <Skeleton className={`mt-3 h-7 w-3/4 ${onNavy}`} />
        <Skeleton className={`mt-3 h-4 w-2/3 ${onNavy}`} />
        <div className="mt-5 flex items-center gap-2">{[0, 1, 2].map((i) => <Skeleton key={i} className={`h-7 flex-1 rounded-full ${onNavy}`} />)}</div>
      </Band>
      <main className="mx-auto -mt-8 max-w-3xl space-y-4 px-4 pb-36 lg:pb-28">
        <div className={`${card} space-y-3 p-5`}><Skeleton className="h-4 w-28" /><Skeleton className="h-6 w-48" /><Skeleton className="h-3.5 w-2/3" /><div className="flex gap-2 pt-1"><Skeleton className="h-12 flex-1 rounded-xl" /><Skeleton className="h-12 flex-1 rounded-xl" /></div></div>
        <div className={`${card} space-y-4 p-5`}><Skeleton className="h-5 w-56" /><Skeleton className="h-28 w-full rounded-xl" /><div className="grid grid-cols-2 gap-2"><Skeleton className="h-12 rounded-xl" /><Skeleton className="h-12 rounded-xl" /></div></div>
      </main>
    </div>
  );
}

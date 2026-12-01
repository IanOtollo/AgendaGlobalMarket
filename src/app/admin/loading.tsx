import { Skeleton } from "@/components/ui/skeleton";

// Shown inside the admin frame while the next admin page loads: a page title, a row of figures and a list, the shape most admin pages have.
export default function AdminLoading() {
  const card = "rounded-lg border border-border bg-card";
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Loading</span>
      <div className="mb-8 flex items-start justify-between gap-4"><div className="space-y-2.5"><Skeleton className="h-8 w-56" /><Skeleton className="h-4 w-72 max-w-full" /></div><Skeleton className="hidden h-10 w-36 sm:block" /></div>
      <div className={`${card} grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5`}>
        {[0, 1, 2, 3, 4].map((i) => <div key={i} className="border-b border-border p-5 last:border-b-0 lg:border-b-0"><Skeleton className="h-3 w-24" /><Skeleton className="mt-3 h-7 w-20" /></div>)}
      </div>
      <div className={`${card} mt-6`}>
        <div className="border-b border-border px-5 py-4"><Skeleton className="h-5 w-40" /><Skeleton className="mt-2 h-3.5 w-64 max-w-full" /></div>
        <ul className="divide-y divide-border">
          {[0, 1, 2, 3, 4, 5].map((i) => <li key={i} className="flex items-center gap-4 px-5 py-3.5"><Skeleton className="h-9 w-9 shrink-0 rounded-full" /><div className="min-w-0 flex-1 space-y-2"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-3.5 w-1/2" /></div><Skeleton className="hidden h-4 w-24 sm:block" /></li>)}
        </ul>
      </div>
    </div>
  );
}

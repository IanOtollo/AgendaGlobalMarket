"use client";
import { usePathname } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";

/*
 * Loading screens for the admin. Each one is built from the real page it stands in for (same header, same filters, same columns,
 * same number of rows as the page shows by default), so the page does not change shape when the data arrives.
 * `AdminRouteSkeleton` picks the right one from the address being opened.
 */

const card = "rounded-lg border border-border bg-card";

function Status({ children, label = "Loading" }: { children: React.ReactNode; label?: string }) {
  return <div role="status" aria-busy="true"><span className="sr-only">{label}</span>{children}</div>;
}

/** PageHeader: a title and a line under it on the left, an action button on the right. */
function Header({ action = true, sub = true }: { action?: boolean; sub?: boolean }) {
  return (
    <div className="mb-8 flex items-start justify-between gap-4">
      <div className="space-y-2.5"><Skeleton className="h-8 w-56" />{sub && <Skeleton className="h-4 w-72 max-w-full" />}</div>
      {action && <Skeleton className="h-10 w-36 shrink-0 rounded-md" />}
    </div>
  );
}

/** A table: a header row and `rows` body rows with `cols` equal columns, like the real tables. Phones get the stacked-row version. */
function Table({ cols, rows = 8, min = "" }: { cols: number; rows?: number; min?: string }) {
  const w = ["w-3/4", "w-1/2", "w-2/3", "w-5/6", "w-1/2", "w-1/3", "w-2/3", "w-1/2"];
  const grid = { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` };
  return (
    <>
      <ul className="divide-y divide-border md:hidden">
        {Array.from({ length: rows }, (_, i) => (
          <li key={i} className="space-y-2 px-4 py-3.5"><div className="flex items-center justify-between"><Skeleton className="h-4 w-24" /><Skeleton className="h-5 w-16 rounded-md" /></div><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3.5 w-1/2" /></li>
        ))}
      </ul>
      <div className={`hidden overflow-hidden md:block ${min}`}>
        <div className="grid gap-4 border-b border-border px-4 py-3" style={grid}>{Array.from({ length: cols }, (_, i) => <Skeleton key={i} className="h-3 w-2/3" />)}</div>
        <div className="divide-y divide-border">
          {Array.from({ length: rows }, (_, r) => (
            <div key={r} className="grid items-center gap-4 px-4 py-3.5" style={grid}>{Array.from({ length: cols }, (_, i) => <Skeleton key={i} className={`h-4 ${w[(i + r) % w.length]}`} />)}</div>
          ))}
        </div>
      </div>
    </>
  );
}

function Tabs({ n }: { n: number }) {
  return <div className="flex flex-wrap gap-x-5 pb-3">{Array.from({ length: n }, (_, i) => <Skeleton key={i} className="h-4 w-20" />)}</div>;
}

function Pager() {
  return <div className="flex items-center justify-between border-t border-border px-4 py-3"><Skeleton className="h-4 w-32" /><div className="flex gap-2"><Skeleton className="h-9 w-9 rounded-md" /><Skeleton className="h-9 w-9 rounded-md" /></div></div>;
}

/** A card with a heading and a line, then `rows` list rows (a dot or avatar, two lines, and a tag). */
function ListCard({ rows, avatar }: { rows: number; avatar?: boolean }) {
  return (
    <section className={card}>
      <div className="border-b border-border px-5 py-4"><Skeleton className="h-5 w-40" /><Skeleton className="mt-2 h-3.5 w-64 max-w-full" /></div>
      <ul className="divide-y divide-border">
        {Array.from({ length: rows }, (_, i) => (
          <li key={i} className="flex items-center gap-4 px-5 py-3.5">
            {avatar && <Skeleton className="h-9 w-9 shrink-0 rounded-full" />}
            <div className="min-w-0 flex-1 space-y-2"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3.5 w-1/2" /></div>
            <Skeleton className="h-5 w-16 rounded-md" />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Dashboard() {
  return (
    <Status label="Loading the dashboard">
      <Header />
      <div className={`${card} grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-border`}>
        {[0, 1, 2, 3, 4].map((i) => <div key={i} className="border-b border-border p-5 last:border-b-0 lg:border-b-0"><Skeleton className="h-3 w-24" /><Skeleton className="mt-3 h-7 w-20" /></div>)}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2"><ListCard rows={5} /><ListCard rows={5} /></div>
      <div className="mt-6"><ListCard rows={6} avatar /></div>
    </Status>
  );
}

function WorkOrders() {
  return (
    <Status label="Loading work orders">
      <Header />
      <div className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 pt-3"><Tabs n={6} /><Skeleton className="mb-3 h-9 w-64 rounded-md" /></div>
        <Table cols={8} rows={8} />
        <Pager />
      </div>
    </Status>
  );
}

function Team() {
  return (
    <Status label="Loading the team">
      <Header />
      <div className="mb-4 flex flex-wrap items-center gap-3"><Skeleton className="h-10 w-full rounded-md sm:w-72" /><Skeleton className="h-10 w-44 rounded-md" /><Skeleton className="h-10 w-52 rounded-md" /></div>
      <div className={card}><Table cols={8} rows={10} /></div>
    </Status>
  );
}

function Customers() {
  return (
    <Status label="Loading customers">
      <Header />
      <Skeleton className="mb-4 h-10 w-full max-w-sm rounded-md" />
      <div className={card}><Table cols={4} rows={8} /><Pager /></div>
    </Status>
  );
}

function Requests() {
  return (
    <Status label="Loading requests">
      <Header action={false} />
      <div className={card}>
        <div className="border-b border-border px-4 pt-3"><Tabs n={3} /></div>
        <div className="flex flex-wrap gap-2 border-b border-border px-4 py-3">{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-7 w-24 rounded-full" />)}</div>
        <ul className="divide-y divide-border">
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className="px-5 py-5">
              <div className="flex flex-wrap items-start justify-between gap-3"><div className="space-y-2"><Skeleton className="h-5 w-40" /><div className="flex gap-2"><Skeleton className="h-5 w-16 rounded-md" /><Skeleton className="h-5 w-20 rounded-md" /><Skeleton className="h-5 w-32" /></div></div><div className="flex gap-2"><Skeleton className="h-9 w-32 rounded-md" /><Skeleton className="h-9 w-28 rounded-md" /></div></div>
              <div className="mt-3 max-w-[70ch] space-y-2"><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-4/5" /></div>
              <div className="mt-4 flex gap-2"><Skeleton className="h-9 w-40 rounded-md" /><Skeleton className="h-9 w-24 rounded-md" /></div>
            </li>
          ))}
        </ul>
      </div>
    </Status>
  );
}

function Schedule() {
  return (
    <Status label="Loading the schedule">
      <Header sub={false} action={false} />
      <div className="mb-4 flex items-center justify-between gap-3"><Skeleton className="h-9 w-48 rounded-md" /><div className="flex gap-2"><Skeleton className="h-9 w-9 rounded-md" /><Skeleton className="h-9 w-20 rounded-md" /><Skeleton className="h-9 w-9 rounded-md" /></div></div>
      <div className={`${card} overflow-hidden`}>
        <div className="grid grid-cols-7 border-b border-border">{Array.from({ length: 7 }, (_, i) => <div key={i} className="px-3 py-3"><Skeleton className="h-3.5 w-10" /></div>)}</div>
        <div className="grid grid-cols-7">
          {Array.from({ length: 35 }, (_, i) => <div key={i} className="min-h-24 space-y-1.5 border-b border-r border-border p-2"><Skeleton className="h-3.5 w-5" />{i % 3 !== 1 && <Skeleton className="h-5 w-full rounded" />}{i % 5 === 0 && <Skeleton className="h-5 w-3/4 rounded" />}</div>)}
        </div>
      </div>
    </Status>
  );
}

function Reports() {
  return (
    <Status label="Loading reports">
      <Header />
      <section className={`${card} mb-6 p-4`}>
        <div className="flex flex-wrap gap-2">{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-9 w-24 rounded-md" />)}</div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <div key={i}><Skeleton className="mb-1.5 h-3.5 w-16" /><Skeleton className="h-10 w-full rounded-md" /></div>)}</div>
      </section>
      <div className={`${card} mb-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-border`}>
        {[0, 1, 2, 3, 4].map((i) => <div key={i} className="border-b border-border p-5 last:border-b-0 lg:border-b-0"><Skeleton className="h-3 w-24" /><Skeleton className="mt-3 h-7 w-24" /></div>)}
      </div>
      <div className={card}><div className="border-b border-border px-5 py-4"><Skeleton className="h-5 w-48" /></div><Table cols={7} rows={8} /></div>
    </Status>
  );
}

function Settings() {
  return (
    <Status label="Loading settings">
      <Header action={false} />
      <div className="space-y-4">
        {[0, 1, 2, 3].map((i) => <section key={i} className={`${card} flex items-center justify-between gap-4 p-5`}><div className="space-y-2"><Skeleton className="h-6 w-40" /><Skeleton className="h-4 w-72 max-w-full" /></div><Skeleton className="h-5 w-5 shrink-0 rounded" /></section>)}
      </div>
    </Status>
  );
}

function Crumb({ last }: { last: string }) {
  return <div className="mb-4 flex items-center gap-2"><Skeleton className="h-4 w-24" /><span aria-hidden className="text-muted-foreground">/</span><Skeleton className={`h-4 ${last}`} /></div>;
}

function Order() {
  return (
    <Status label="Loading the work order">
      <Crumb last="w-20" />
      <header className={card}>
        <div className="flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
          <div className="min-w-0 flex-1 space-y-3"><div className="flex gap-2"><Skeleton className="h-4 w-24" /><Skeleton className="h-5 w-20 rounded-md" /><Skeleton className="h-5 w-24 rounded-md" /></div><Skeleton className="h-8 w-80 max-w-full" /><Skeleton className="h-4 w-64" /></div>
          <div className="flex gap-2"><Skeleton className="h-10 w-28 rounded-md" /><Skeleton className="h-10 w-36 rounded-md" /></div>
        </div>
        <div className="border-t border-border px-5 py-4 sm:px-6"><div className="flex items-center gap-2">{[0, 1, 2, 3].map((i) => <div key={i} className="flex flex-1 items-center gap-2"><Skeleton className="h-6 w-6 shrink-0 rounded-full" /><Skeleton className="h-3 flex-1" /></div>)}</div></div>
      </header>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className={card}><div className="border-b border-border px-5 py-4"><Skeleton className="h-5 w-40" /></div><div className="space-y-3 p-5">{[0, 1, 2].map((i) => <div key={i} className="flex gap-3"><Skeleton className="h-10 flex-1 rounded-md" /><Skeleton className="h-10 w-20 rounded-md" /><Skeleton className="h-10 w-24 rounded-md" /></div>)}<Skeleton className="h-9 w-36 rounded-md" /></div></section>
          <section className={card}><div className="border-b border-border px-5 py-4"><Skeleton className="h-5 w-32" /></div><div className="space-y-3 p-5"><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-5/6" /><Skeleton className="h-24 w-full rounded-md" /></div></section>
        </div>
        <div className="space-y-6"><ListCard rows={3} /><section className={card}><div className="border-b border-border px-5 py-4"><Skeleton className="h-5 w-28" /></div><div className="space-y-3 p-5">{[0, 1, 2].map((i) => <div key={i} className="flex justify-between"><Skeleton className="h-4 w-24" /><Skeleton className="h-4 w-16" /></div>)}</div></section></div>
      </div>
    </Status>
  );
}

function NewOrder() {
  return (
    <Status label="Loading the new work order form">
      <Crumb last="w-12" />
      <Skeleton className="mb-6 h-8 w-56" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className={card}><div className="border-b border-border px-5 py-4"><Skeleton className="h-5 w-24" /><Skeleton className="mt-2 h-3.5 w-80 max-w-full" /></div><div className="space-y-4 p-5"><div><Skeleton className="mb-1.5 h-4 w-28" /><Skeleton className="h-11 w-full rounded-md" /></div><div className="grid gap-4 sm:grid-cols-2"><Skeleton className="h-11 rounded-md" /><Skeleton className="h-11 rounded-md" /></div></div></section>
          <section className={card}><div className="border-b border-border px-5 py-4"><Skeleton className="h-5 w-28" /></div><div className="space-y-4 p-5"><div className="grid grid-cols-2 gap-2 sm:grid-cols-5">{Array.from({ length: 10 }, (_, i) => <Skeleton key={i} className="h-11 rounded-md" />)}</div><Skeleton className="h-11 w-full rounded-md" /><Skeleton className="h-24 w-full rounded-md" /></div></section>
        </div>
        <section className={`${card} h-fit`}><div className="border-b border-border px-5 py-4"><Skeleton className="h-5 w-32" /></div><div className="space-y-3 p-5"><Skeleton className="h-11 w-full rounded-md" /><Skeleton className="h-11 w-full rounded-md" /><Skeleton className="h-11 w-full rounded-md" /></div></section>
      </div>
    </Status>
  );
}

/** The invoice: a white A4 sheet, centred, with the logo, the billing details and a table of lines. */
function Invoice() {
  return (
    <Status label="Loading the invoice">
      <div className="mx-auto max-w-[210mm] rounded-md border border-border bg-card p-10">
        <div className="flex items-start justify-between"><Skeleton className="h-16 w-44" /><div className="space-y-2 text-right"><Skeleton className="ml-auto h-7 w-32" /><Skeleton className="ml-auto h-4 w-28" /></div></div>
        <div className="mt-10 grid grid-cols-2 gap-8"><div className="space-y-2"><Skeleton className="h-4 w-20" /><Skeleton className="h-5 w-40" /><Skeleton className="h-4 w-32" /></div><div className="space-y-2"><Skeleton className="h-4 w-20" /><Skeleton className="h-5 w-40" /></div></div>
        <div className="mt-10 space-y-3 border-t border-border pt-6">{[0, 1, 2, 3].map((i) => <div key={i} className="flex gap-4"><Skeleton className="h-4 flex-1" /><Skeleton className="h-4 w-12" /><Skeleton className="h-4 w-20" /><Skeleton className="h-4 w-24" /></div>)}</div>
        <div className="mt-8 ml-auto w-64 space-y-2"><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-full" /><Skeleton className="h-6 w-full" /></div>
      </div>
    </Status>
  );
}

export function AdminRouteSkeleton({ path: forced }: { path?: string } = {}) {
  const current = usePathname();
  const seg = (forced ?? current ?? "/admin").split("/").filter(Boolean).slice(1); // after "admin"
  switch (seg[0]) {
    case undefined: return <Dashboard />;
    case "work-orders": return seg[1] === "new" ? <NewOrder /> : seg[1] ? <Order /> : <WorkOrders />;
    case "team": return <Team />;
    case "customers": return <Customers />;
    case "requests": return <Requests />;
    case "schedule": return <Schedule />;
    case "reports": return <Reports />;
    case "settings": return <Settings />;
    case "invoice": return <Invoice />;
    default: return <Dashboard />;
  }
}

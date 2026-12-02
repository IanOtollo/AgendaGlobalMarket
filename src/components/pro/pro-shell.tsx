"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, LayoutDashboard, LogOut, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

// The pro portal frame. Desktop (lg and up): a left sidebar like the admin's, with the three sections. Phones and tablets: a
// slim navy top bar plus a bottom bar with the same three sections. Pages extend the navy top bar with their own header band.
export function ProShell({ name, trade, business, slug, children }: { name: string; trade: string; business: string; slug: string; children: React.ReactNode }) {
  const path = usePathname() ?? "";
  const base = `/pro/${slug}`;
  const items = [
    { href: base, label: "Dashboard", icon: LayoutDashboard, active: path === base },
    { href: `${base}/work-orders`, label: "Work orders", icon: ClipboardList, active: path.startsWith(`${base}/work-orders`) || path.startsWith(`${base}/jobs`) },
    { href: `${base}/profile`, label: "Profile", icon: UserRound, active: path.startsWith(`${base}/profile`) },
  ];
  // A single job has its own action bar, so the phone bottom bar steps aside there.
  const showBar = !path.startsWith(`${base}/jobs/`);
  const signOut = (
    <form action="/api/auth/logout" method="post">
      <button className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary-foreground/10 px-3 py-2.5 text-sm font-medium transition hover:bg-primary-foreground/20" aria-label="Sign out">
        <LogOut className="h-4 w-4" aria-hidden /> <span className="hidden lg:inline">Sign out</span>
      </button>
    </form>
  );

  return (
    <div className="min-h-screen bg-muted/70 lg:flex">
      {/* Desktop sidebar */}
      <aside className="on-dark hidden bg-primary text-primary-foreground lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col">
        <div className="flex items-center gap-3 px-5 py-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-mark-dark.png" alt="" width={240} height={259} className="h-11 w-auto" />
          <span className="leading-tight">
            <span className="block text-sm font-semibold">{business}</span>
            <span className="block text-xs text-primary-foreground/60">Field professionals</span>
          </span>
        </div>
        <nav aria-label="Sections" className="flex flex-1 flex-col gap-1 px-3 pt-2">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-primary-foreground/40">My work</p>
          {items.map(({ href, label, icon: Icon, active }) => (
            <Link key={href} href={href} aria-current={active ? "page" : undefined}
              className={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition", active ? "bg-primary-foreground/10 text-primary-foreground" : "text-primary-foreground/60 hover:bg-primary-foreground/5 hover:text-primary-foreground")}>
              <Icon className="h-4 w-4" aria-hidden /> {label}
            </Link>
          ))}
        </nav>
        <div className="space-y-3 border-t border-primary-foreground/10 p-4">
          <Link href={`${base}/profile`} className="block rounded-lg px-2 py-1.5 leading-tight transition hover:bg-primary-foreground/5">
            <span className="block truncate text-sm font-semibold">{name}</span>
            <span className="block truncate text-xs text-primary-foreground/60">{trade}</span>
          </Link>
          {signOut}
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        {/* Phone and tablet top bar */}
        <header className="on-dark bg-primary text-primary-foreground lg:hidden">
          <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-mark-dark.png" alt="" width={240} height={259} className="h-10 w-auto" />
            <Link href={base} className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-sm font-semibold">{name}</span>
              <span className="block truncate text-xs text-primary-foreground/70">{trade} · {business}</span>
            </Link>
            <div className="shrink-0">{signOut}</div>
          </div>
        </header>

        {children}
      </div>

      {showBar && (
        <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-[46] border-t border-border bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
          <ul className="grid grid-cols-3">
            {items.map(({ href, label, icon: Icon, active }) => (
              <li key={href}>
                <Link href={href} aria-current={active ? "page" : undefined}
                  className={cn("relative flex flex-col items-center gap-1 px-1 py-2.5 text-[11px] font-medium transition", active ? "text-foreground" : "text-muted-foreground")}>
                  {active && <span className="absolute inset-x-8 top-0 h-0.5 bg-brand" />}
                  <Icon className="h-5 w-5" strokeWidth={active ? 2.25 : 1.75} aria-hidden />
                  <span>{label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}

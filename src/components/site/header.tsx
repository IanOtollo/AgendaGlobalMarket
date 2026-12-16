"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu } from "lucide-react";
import { iconOf } from "@/lib/trades";
import { DIVISIONS } from "@/content/divisions";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ds/button";
import { Sheet } from "@/components/ds/sheet";
import { Container } from "@/components/ds/primitives";
import { BRAND } from "@/lib/config";
import { useSiteData, useSiteUi, useTrades } from "./providers";
import { SearchBox } from "./search-box";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      {/* The emblem from the logo (transparent, in the right colours for light or dark), with the name set beside it:
          the full lockup is too tall for a slim header. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo-mark.png" alt="" width={240} height={259} className="logo-on-light h-11 w-auto" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo-mark-dark.png" alt="" width={240} height={259} className="logo-on-dark h-11 w-auto" />
      <span aria-hidden className="block min-w-0 leading-none text-foreground">
        <span className="block text-[15px] font-bold tracking-wide sm:text-[17px]">ONE AGENDA</span>
        <span className="mt-1 block text-[9px] font-medium tracking-[0.24em] sm:text-[10px] sm:tracking-[0.3em]">GLOBAL MARKET</span>
      </span>
      <span className="sr-only">{BRAND.name}</span>
    </span>
  );
}

export function SiteHeader() {
  const path = usePathname();
  const { pros } = useSiteData();
  const CATEGORY_LIST = useTrades();
  const { heroSearchVisible } = useSiteUi();
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const [menu, setMenu] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => { setMega(false); setMenu(false); }, [path]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (!mega) return;
    const down = (e: MouseEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setMega(false); };
    const key = (e: KeyboardEvent) => e.key === "Escape" && setMega(false);
    document.addEventListener("mousedown", down); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, [mega]);

  const counts = useMemo(() => Object.fromEntries(CATEGORY_LIST.map((c) => [c.name, pros.filter((p) => p.category === c.name).length])), [pros]);

  const navLink = "flex min-h-11 items-center rounded-lg px-3 text-[15px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground";

  return (
    <>
      <header className={cn("sticky top-0 z-50 border-b print:hidden transition-colors duration-240 ease-ui", scrolled ? "border-border bg-background/85 backdrop-blur-md" : "border-transparent bg-background")}>
        <Container className="flex h-16 items-center gap-3">
          <Link href="/" aria-label={`${BRAND.name} home`} className="min-w-0 shrink-0"><BrandMark /></Link>

          <nav aria-label="Main" className="ml-4 hidden items-center gap-1 lg:flex">
            <div ref={wrap} className="relative">
              <button aria-expanded={mega} aria-haspopup="true" onClick={() => setMega((m) => !m)} className={cn(navLink, "gap-1", mega && "bg-muted text-foreground")}>
                Services <ChevronDown className={cn("h-4 w-4 transition-transform duration-150", mega && "rotate-180")} aria-hidden />
              </button>
              {mega && (
                <div className="absolute left-0 top-full mt-2 w-[44rem] rounded-card border border-border bg-card p-6 shadow-hover">
                  <div>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                      {DIVISIONS.map((d) => (
                        <div key={d.slug}>
                          <Link href={`/divisions/${d.slug}`} className="flex gap-2 rounded-lg p-2 hover:bg-muted"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-small font-bold text-on-accent" aria-hidden>{d.letter}</span><span className="text-[15px] font-semibold leading-snug">{d.name}</span></Link>
                          <ul className="mt-1 pl-10">
                            {CATEGORY_LIST.filter((c) => d.trades.includes(c.name)).map((c) => <li key={c.slug}><Link href={`/services/${c.slug}`} className="flex min-h-9 items-center text-[14px] text-muted-foreground hover:text-foreground hover:underline">{c.name}</Link></li>)}
                          </ul>
                        </div>
                      ))}
                    </div>
                    <Link href="/services" className="mt-4 flex min-h-11 items-center rounded-lg p-2 text-[15px] font-semibold underline underline-offset-4 hover:bg-muted">All services</Link>
                  </div>
                </div>
              )}
            </div>
            <Link href="/corporate" className={navLink}>Corporate</Link>
            <Link href="/how-it-works" className={navLink}>How it works</Link>
            <Link href="/become-a-pro" className={navLink}>For pros</Link>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <div className={cn("hidden w-72 transition-all duration-240 ease-ui xl:block", heroSearchVisible ? "pointer-events-none translate-y-1 opacity-0" : "translate-y-0 opacity-100")} aria-hidden={heroSearchVisible}>
              <SearchBox variant="compact" />
            </div>
            <ButtonLink href="/request-a-quote?mode=book" variant="secondary" className="hidden xl:inline-flex">Make a Booking</ButtonLink>
            <ButtonLink href="/request-a-quote" variant="accent" className="hidden lg:inline-flex">Book a PRO</ButtonLink>
            <button onClick={() => setMenu(true)} aria-label="Open menu" className="flex h-11 w-11 items-center justify-center rounded-lg border border-border-strong lg:hidden"><Menu className="h-5 w-5" /></button>
          </div>
        </Container>
      </header>

      <Sheet open={menu} onClose={() => setMenu(false)} title="Menu">
        <div className="space-y-6">
          <SearchBox variant="compact" />
          <nav aria-label="Mobile">
            <p className="text-micro font-semibold uppercase tracking-wide text-muted-foreground">Our services</p>
            <ul className="mt-1">
              {DIVISIONS.map((d) => <li key={d.slug}><Link href={`/divisions/${d.slug}`} className="flex min-h-12 items-center gap-3 border-b border-border text-base font-medium"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-small font-bold text-on-accent" aria-hidden>{d.letter}</span>{d.name}</Link></li>)}
              <li><Link href="/services" className="flex min-h-12 items-center border-b border-border text-base font-semibold">All services</Link></li>
            </ul>
            <ul className="mt-4">
              {[["Book a PRO", "/request-a-quote"], ["Make a Booking", "/request-a-quote?mode=book"], ["Corporate & property management", "/corporate"], ["How it works", "/how-it-works"], ["For pros", "/become-a-pro"], ["Trust and safety", "/trust-and-safety"], ["About", "/about"], ["Contact", "/contact"], ["FAQ", "/help"]].map(([l, h]) => (
                <li key={h}><Link href={h} className="flex min-h-12 items-center border-b border-border text-base">{l}</Link></li>
              ))}
            </ul>
          </nav>
        </div>
      </Sheet>
    </>
  );
}

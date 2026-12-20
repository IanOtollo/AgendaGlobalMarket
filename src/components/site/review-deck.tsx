"use client";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, type PanInfo } from "framer-motion";
import { BadgeCheck, Star } from "lucide-react";
import { serviceDetail } from "@/content/services";
import { iconOf, tradeByName } from "@/lib/trades";
import { cn } from "@/lib/utils";
import { useTrades } from "./providers";

export type DeckReview = { id: string; stars: number; comment: string; proName: string; proSlug: string; category: string };

// How far each card sits from the one in front. Small and tidy: a hand of cards, not a full-width gallery.
const GEO = {
  wide: { w: 252, h: 372, dx: 168, rot: 7, drop: 10, scale: 0.06, show: 2 },
  narrow: { w: 214, h: 356, dx: 46, rot: 6, drop: 7, scale: 0.08, show: 2 },
};

/**
 * Real customer reviews as a fanned hand of cards. The card in front is the one being read; the others fan out behind it.
 * Tap a card to bring it forward (arrow keys and swiping work too); the deck also turns by itself every 4.1 seconds. Each card shows the service photo, the stars,
 * the customer's words and who they were reviewing. No customer names or details, only what the public site may show.
 */
export function ReviewDeck({ items }: { items: DeckReview[] }) {
  const reduce = useReducedMotion();
  const trades = useTrades();
  const [deck, setDeck] = useState(items);
  const [active, setActive] = useState(0);
  const [narrow, setNarrow] = useState(false);
  const g = narrow ? GEO.narrow : GEO.wide;
  const n = deck.length;

  useEffect(() => { setDeck(items); setActive(0); }, [items]);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const on = () => setNarrow(mq.matches);
    on(); mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const go = (d: number) => setActive((a) => (a + d + n) % n);

  // Every 4.1 seconds the front card slips to the back and the next one comes forward. It holds still while someone is pointing at,
  // touching or focusing the deck, when the tab is hidden, and for anyone who has asked their device for less motion.
  const [hold, setHold] = useState(false);
  useEffect(() => {
    if (reduce || hold || n < 2) return;
    const id = setInterval(() => { if (document.visibilityState === "visible") setActive((a) => (a + 1) % n); }, 4100);
    return () => clearInterval(id);
  }, [reduce, hold, n]);
  const onDragEnd = (_: unknown, info: PanInfo) => { if (info.offset.x < -50) go(1); else if (info.offset.x > 50) go(-1); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
  };
  const spring = useMemo(() => (reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 240, damping: 27, mass: 0.9 }), [reduce]);

  return (
    <div>
      <div
        role="group" aria-roledescription="carousel" aria-label="Customer reviews" tabIndex={0} onKeyDown={onKey} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)} onPointerDown={() => setHold(true)} onPointerUp={() => setHold(false)} onPointerCancel={() => setHold(false)}
        className="relative mx-auto w-full max-w-5xl overflow-hidden rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-ring [touch-action:pan-y]"
        style={{ height: g.h + 72 }}
      >
        <motion.div drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.15} onDragEnd={onDragEnd} className="absolute inset-0">
          {deck.map((r, i) => {
            const k = (i - active + n) % n;
            const off = k > n / 2 ? k - n : k; // -n/2 .. n/2, 0 is the card in front
            const abs = Math.abs(off);
            const visible = abs <= g.show;
            const d = serviceDetail(r.category);
            const Icon = iconOf(tradeByName(trades, r.category)?.icon);
            const front = off === 0;
            return (
              <motion.div
                key={r.id}
                initial={false}
                animate={{ x: off * g.dx, y: abs * abs * g.drop, rotate: off * g.rot, scale: 1 - Math.min(abs, 4) * g.scale, opacity: visible ? 1 : 0 }}
                transition={spring}
                style={{ width: g.w, height: g.h, left: "50%", marginLeft: -g.w / 2, top: 28, zIndex: 20 - abs, pointerEvents: visible ? "auto" : "none", transformOrigin: "50% 120%" }}
                className={cn("absolute flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-hover", !front && "cursor-pointer")}
                onClick={() => !front && setActive(i)}
                aria-hidden={!front && !visible ? true : undefined}
              >
                <div className="relative h-[46%] shrink-0 bg-inverse">
                  {d?.image
                    ? <Image src={d.image} alt="" fill unoptimized sizes="260px" className="object-cover object-top" />
                    : <div className="on-dark flex h-full items-center justify-center text-brand"><Icon className="h-14 w-14" strokeWidth={1.25} aria-hidden /></div>}
                  <span className="absolute left-3 top-3 rounded-full bg-card px-2.5 py-1 text-[12px] font-semibold shadow-sm">{r.category}</span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p role="img" className="flex items-center gap-0.5" aria-label={`${r.stars} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((s) => <Star key={s} className={s <= r.stars ? "h-4 w-4 fill-foreground text-foreground" : "h-4 w-4 text-border-strong"} aria-hidden />)}
                  </p>
                  <blockquote className="mt-2.5 line-clamp-4 flex-1 text-[15px] leading-relaxed">“{r.comment}”</blockquote>
                  <p className="mt-2 flex items-center gap-1.5 border-t border-border pt-3 text-small text-muted-foreground">
                    <BadgeCheck className="h-4 w-4 shrink-0 text-verified" aria-hidden />
                    <span className="min-w-0 truncate">Customer of{" "}
                      <Link href={`/professionals/${r.proSlug}`} tabIndex={front ? 0 : -1} onClick={(e) => e.stopPropagation()} className="font-medium text-foreground underline underline-offset-4">{r.proName}</Link>
                    </span>
                  </p>
                </div>
                {!front && <span className="absolute inset-0"><span className="sr-only">Show this review, by a customer of {r.proName}</span></span>}
              </motion.div>
            );
          })}
        </motion.div>
      </div>

    </div>
  );
}

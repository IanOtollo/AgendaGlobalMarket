"use client";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

// Real photographs from the service pages. `to` is the service page each slide leads to.
const SLIDES = [
  { src: "/images/services/plumbing.jpg", name: "Plumbing", to: "/services/plumbing" },
  { src: "/images/services/electrical.jpg", name: "Electrical", to: "/services/electrical" },
  { src: "/images/services/carpentry.jpg", name: "Carpentry", to: "/services/carpentry" },
  { src: "/images/services/painting.jpg", name: "Painting", to: "/services/painting" },
  { src: "/images/services/masonry.jpg", name: "Masonry", to: "/services/masonry" },
  { src: "/images/services/landscaping-gardening.jpg", name: "Landscaping & Gardening", to: "/services/landscaping-gardening" },
  { src: "/images/services/solar-water-energy.jpg", name: "Solar Water & Energy", to: "/services/solar-water-energy" },
  { src: "/images/services/laundry-upholstery.jpg", name: "Cleaning, Laundry & Upholstery", to: "/services/specialised-cleaning" },
  { src: "/images/services/pest-control.jpg", name: "Fumigation & Pest Control", to: "/services/pest-control" },
] as const;

const EVERY_MS = 4500;
const ease = [0.16, 1, 0.3, 1] as const;

/** The hero picture: a crossfading slideshow of the work we manage. Pauses on hover or focus and with the Pause button; still for reduced motion. */
export function HeroSlideshow({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const go = useCallback((d: number) => setI((n) => (n + d + SLIDES.length) % SLIDES.length), []);
  const playing = !reduce && !paused && !hover;

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => go(1), EVERY_MS);
    return () => clearTimeout(t);
  }, [playing, i, go]);

  const s = SLIDES[i];
  return (
    <div className={cn("w-full md:max-w-[28rem]", className)} role="region" aria-roledescription="carousel" aria-label="Our services in pictures"
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-border bg-inverse shadow-hover">
        <AnimatePresence initial={false}>
          <motion.div key={s.src} className="absolute inset-0"
            initial={{ opacity: 0, scale: reduce ? 1 : 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.9, ease }}>
            <Image src={s.src} alt={`${s.name}: a One Agenda Global Market professional at work`} fill priority={i === 0} sizes="(min-width: 1024px) 28rem, 90vw" className="object-cover" />
          </motion.div>
        </AnimatePresence>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-inverse/85 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
          <Link href={s.to} className="group min-w-0 text-inverse-foreground" aria-live={playing ? "off" : "polite"}>
            <span className="block text-small font-semibold uppercase tracking-[0.16em] text-brand">{String(i + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")}</span>
            <span className="mt-1 flex items-center gap-1.5 text-xl font-semibold leading-tight">{s.name}<ArrowUpRight className="h-5 w-5 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden /></span>
          </Link>
          <div className="flex shrink-0 items-center gap-1.5">
            <button type="button" onClick={() => go(-1)} aria-label="Previous picture" className="flex h-11 w-11 items-center justify-center rounded-full bg-inverse-foreground/15 text-inverse-foreground backdrop-blur hover:bg-inverse-foreground/25"><ChevronLeft className="h-5 w-5" aria-hidden /></button>
            <button type="button" onClick={() => go(1)} aria-label="Next picture" className="flex h-11 w-11 items-center justify-center rounded-full bg-inverse-foreground/15 text-inverse-foreground backdrop-blur hover:bg-inverse-foreground/25"><ChevronRight className="h-5 w-5" aria-hidden /></button>
          </div>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-3">
        {!reduce && (
          <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play slideshow" : "Pause slideshow"} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border-strong hover:bg-muted">
            {paused ? <Play className="h-4 w-4" aria-hidden /> : <Pause className="h-4 w-4" aria-hidden />}
          </button>
        )}
        <ul className="flex flex-1 items-center gap-1.5" aria-label="Choose a picture">
          {SLIDES.map((x, n) => (
            <li key={x.src} className="flex-1">
              <button type="button" onClick={() => setI(n)} aria-label={`Show ${x.name}`} aria-current={n === i} className="flex h-6 w-full items-center">
                <span className={cn("block h-1 w-full rounded-full transition-colors duration-200", n === i ? "bg-brand" : "bg-border-strong hover:bg-muted-foreground")} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

"use client";
import { useCallback, useEffect, useState, type ReactNode } from "react";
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

/**
 * The hero IS the slideshow: photographs fill the whole opening section, crossfading, with the headline and buttons laid over a navy
 * wash so the words are always readable (phone and desktop alike). Pauses on hover/focus and with the Pause button; still for reduced motion.
 */
export function HeroSlideshow({ children }: { children: ReactNode }) {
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
  const round = "flex h-11 w-11 items-center justify-center rounded-full bg-inverse-foreground/15 text-inverse-foreground backdrop-blur hover:bg-inverse-foreground/25";
  return (
    <section className="on-dark relative isolate flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden bg-inverse text-inverse-foreground" role="region" aria-roledescription="carousel" aria-label="Our services in pictures"
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div className="absolute inset-0 -z-10" aria-hidden={false}>
        <AnimatePresence initial={false}>
          <motion.div key={s.src} className="absolute inset-0"
            initial={{ opacity: 0, scale: reduce ? 1 : 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 1.1, ease }}>
            <Image src={s.src} alt={`${s.name}: a One Agenda Global Market professional at work`} fill priority={i === 0} sizes="100vw" className="object-cover" />
          </motion.div>
        </AnimatePresence>
        {/* Navy wash: darker where the words sit (bottom on phones, left on desktop) */}
        <div className="absolute inset-0 bg-gradient-to-t from-inverse via-inverse/80 to-inverse/35 lg:bg-gradient-to-r lg:from-inverse lg:via-inverse/75 lg:to-inverse/20" />
      </div>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-4 pb-6 pt-16 sm:px-6 lg:justify-center lg:px-8 lg:pb-10">
        {children}
      </div>

      <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-4 pb-5 sm:px-6 lg:px-8">
        <Link href={s.to} className="group min-w-0 flex-1" aria-live={playing ? "off" : "polite"}>
          <span className="block text-small font-semibold uppercase tracking-[0.16em] text-brand">{String(i + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")}</span>
          <span className="flex items-center gap-1.5 truncate text-base font-semibold sm:text-lg">{s.name}<ArrowUpRight className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden /></span>
        </Link>
        <div className="flex shrink-0 items-center gap-1.5">
          {!reduce && <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play slideshow" : "Pause slideshow"} className={round}>{paused ? <Play className="h-4 w-4" aria-hidden /> : <Pause className="h-4 w-4" aria-hidden />}</button>}
          <button type="button" onClick={() => go(-1)} aria-label="Previous picture" className={round}><ChevronLeft className="h-5 w-5" aria-hidden /></button>
          <button type="button" onClick={() => go(1)} aria-label="Next picture" className={round}><ChevronRight className="h-5 w-5" aria-hidden /></button>
        </div>
      </div>
      <ul className="mx-auto flex w-full max-w-7xl items-center gap-1.5 px-4 pb-4 sm:px-6 lg:px-8" aria-label="Choose a picture">
        {SLIDES.map((x, n) => (
          <li key={x.src} className="flex-1">
            <button type="button" onClick={() => setI(n)} aria-label={`Show ${x.name}`} aria-current={n === i} className="flex h-6 w-full items-center">
              <span className={cn("block h-1 w-full rounded-full transition-colors duration-200", n === i ? "bg-brand" : "bg-inverse-foreground/30 hover:bg-inverse-foreground/50")} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

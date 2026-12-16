"use client";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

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
 * wash so the words are always readable (phone and desktop alike). Pauses on hover; still for reduced motion.
 */
export function HeroSlideshow({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const go = useCallback((d: number) => setI((n) => (n + d + SLIDES.length) % SLIDES.length), []);
  const playing = !reduce && !hover;

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => go(1), EVERY_MS);
    return () => clearTimeout(t);
  }, [playing, i, go]);

  const s = SLIDES[i];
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

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-4 pb-10 pt-16 sm:px-6 lg:justify-center lg:px-8 lg:pb-14">
        {children}
      </div>

    </section>
  );
}

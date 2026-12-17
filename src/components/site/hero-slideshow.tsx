"use client";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

// Real photographs from the service pages. `to` is the service page each slide leads to.
const SLIDES = [
  { src: "/images/services/plumbing.webp", name: "Plumbing", to: "/services/plumbing" },
  { src: "/images/services/electrical.webp", name: "Electrical", to: "/services/electrical" },
  { src: "/images/services/carpentry.webp", name: "Carpentry", to: "/services/carpentry" },
  { src: "/images/services/painting.webp", name: "Painting", to: "/services/painting" },
  { src: "/images/services/masonry.webp", name: "Masonry", to: "/services/masonry" },
  { src: "/images/services/landscaping-gardening.webp", name: "Landscaping & Gardening", to: "/services/landscaping-gardening" },
  { src: "/images/services/solar-water-energy.webp", name: "Solar Water & Energy", to: "/services/solar-water-energy" },
  { src: "/images/services/laundry-upholstery.webp", name: "Specialised Cleaning", to: "/services/specialised-cleaning" },
  { src: "/images/services/laundry.webp", name: "Professional Laundry", to: "/services/laundry" },
  { src: "/images/services/fumigation.webp", name: "Fumigation", to: "/services/fumigation" },
  { src: "/images/services/pest-control.webp", name: "Pest Control", to: "/services/pest-control" },
  { src: "/images/services/bedbug-removal.webp", name: "Bedbug Removal", to: "/services/bedbug-removal" },
  { src: "/images/services/pet-control-trap.webp", name: "Pet Control", to: "/services/pet-control" },
  { src: "/images/services/moving-storage.webp", name: "Moving & Storage", to: "/services/moving-storage" },
  { src: "/images/services/curtains-draping.webp", name: "Curtains & Draping", to: "/services/curtains-draping" },
  { src: "/images/services/cushions-seat-repairs.webp", name: "Cushions & Seat Repairs", to: "/services/cushions-seat-repairs" },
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
    <section className="on-dark relative isolate flex min-h-[calc(100svh-6.5rem)] flex-col overflow-hidden bg-inverse text-inverse-foreground" role="region" aria-roledescription="carousel" aria-label="Our services in pictures"
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div className="absolute inset-0 -z-10">
        {reduce ? (
          <AnimatePresence initial={false}>
            <motion.div key={s.src} className="absolute inset-0 lg:left-auto lg:w-[66%]"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0 }}>
              <Image src={s.src} alt={`${s.name}: a One Agenda Global Market professional at work`} fill priority sizes="(min-width: 1024px) 66vw, 100vw" className="object-cover object-[50%_30%]" />
            </motion.div>
          </AnimatePresence>
        ) : (
          /* Silent looping film of the services at work; the first photograph shows until it plays */
          <video className="absolute inset-x-0 top-0 h-[58%] w-full object-cover object-[60%_30%] lg:inset-y-0 lg:left-auto lg:h-full lg:w-[66%] lg:object-[50%_30%]"
            src="/video/hero.mp4" poster="/video/hero-poster.jpg" autoPlay muted loop playsInline preload="auto" aria-hidden="true" />
        )}
        {/* On desktop the photograph fills the right two-thirds and fades into navy on the left, where the words sit, so the worker is never under the text. On phones the wash is at the bottom. */}
        <div className="absolute inset-0 bg-gradient-to-t from-inverse from-45% via-inverse/60 via-60% to-transparent lg:bg-gradient-to-r lg:from-inverse lg:from-30% lg:via-inverse/50 lg:via-45% lg:to-transparent lg:to-75%" />
      </div>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-4 pb-10 pt-16 sm:px-6 lg:justify-center lg:px-8 lg:pb-14">
        {children}
      </div>

    </section>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { DIVISIONS } from "@/content/divisions";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { useTrades } from "./providers";

const ease = [0.16, 1, 0.3, 1] as const;
const TURN_MS = 3000; // how long each panel stays open before the next one opens

/**
 * The four divisions as tall photo panels. From `lg` they sit side by side and one at a time widens (every 3 seconds; tabbing to one opens it and pauses the turns) to show its tagline,
 * its services and the button; the others fold down to a letter and a name written across. Below `lg` they stack as full-photo cards with
 * everything visible. The panels take turns opening on their own (the cursor has no effect). Each whole panel opens its division page; the service links sit above that link.
 */
export function DivisionsShowcase() {
  const trades = useTrades();
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [focused, setFocused] = useState(false); // keyboard users: the turn-taking pauses while focus is inside
  const rail = useRef<HTMLUListElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const seen = useInView(stage, { margin: "-15% 0px" });
  const [wide, setWide] = useState(false);
  const auto = wide && !reduce && seen && !focused; // desktop: the panels take turns opening, every 3 seconds, whatever the cursor does
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const set = () => setWide(mq.matches);
    set(); mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);
  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % DIVISIONS.length), TURN_MS);
    return () => clearTimeout(t);
  }, [auto, active]);
  const [page, setPage] = useState(0); // which card is in view on a phone
  const [phone, setPhone] = useState(false);
  const [shift, setShift] = useState(0); // how far the row has to travel, in px
  const linked = phone && !reduce; // phones: the row moves sideways as the page scrolls down
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const measure = () => { setPhone(mq.matches); const el = rail.current; if (el) setShift(Math.max(0, el.scrollWidth - el.clientWidth)); };
    measure();
    mq.addEventListener("change", measure); window.addEventListener("resize", measure);
    return () => { mq.removeEventListener("change", measure); window.removeEventListener("resize", measure); };
  }, []);
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0.08, 0.92], [0, -shift]);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (linked) setPage(Math.max(0, Math.min(DIVISIONS.length - 1, Math.round(((v - 0.08) / 0.84) * (DIVISIONS.length - 1)))));
  });
  const onScroll = () => {
    const el = rail.current;
    if (linked || !el || !el.firstElementChild) return;
    const step = (el.firstElementChild as HTMLElement).offsetWidth + 16;
    setPage(Math.max(0, Math.min(DIVISIONS.length - 1, Math.round(el.scrollLeft / step))));
  };
  const goTo = (i: number) => {
    const el = rail.current, st = stage.current;
    if (linked && st) {
      const room = st.offsetHeight - window.innerHeight;
      window.scrollTo({ top: st.offsetTop + room * (0.08 + 0.84 * (i / (DIVISIONS.length - 1))), behavior: "smooth" });
    } else if (el && el.children[i]) el.scrollTo({ left: (el.children[i] as HTMLElement).offsetLeft - el.offsetLeft - 20, behavior: reduce ? "auto" : "smooth" });
  };
  return (
    <div ref={stage} className="relative mt-10 h-[260vh] lg:h-auto">
    <div className="sticky top-24 -mx-5 overflow-x-clip sm:-mx-8 lg:static lg:mx-0 lg:overflow-visible">
    <motion.ul ref={rail} onScroll={onScroll} style={linked ? { x } : undefined} aria-label="Service divisions. Scroll down to move through them."
      className={cn("flex gap-4 px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:px-8", !linked && "max-lg:snap-x max-lg:snap-mandatory max-lg:overflow-x-auto", "lg:h-[34rem] lg:gap-3 lg:px-0 lg:pb-0")}
      initial={reduce ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.6, ease }}>
      {DIVISIONS.map((d, i) => {
        const on = active === i;
        const inside = trades.filter((t) => d.trades.includes(t.name));
        return (
          <li key={d.slug} onFocusCapture={() => { setActive(i); setFocused(true); }} onBlurCapture={() => setFocused(false)}
            className={cn("on-dark group relative isolate min-h-[28rem] w-[84%] shrink-0 overflow-hidden rounded-3xl bg-inverse text-inverse-foreground sm:w-[56%] lg:min-h-0 lg:w-auto lg:shrink lg:basis-0",
              reduce ? "" : "lg:transition-[flex-grow] lg:duration-[650ms] lg:ease-[cubic-bezier(0.16,1,0.3,1)]", on ? "lg:grow-[3]" : "lg:grow-[1]")}>
            <Image src={d.image} alt="" fill sizes="(min-width: 1024px) 40vw, 100vw" className={cn("-z-10 object-cover transition-transform duration-700 ease-ui", on ? "lg:scale-105" : "lg:scale-100")} />
            {/* Navy wash: keeps white words readable, lighter on the open panel so the photo shows */}
            <span aria-hidden className={cn("absolute inset-0 -z-10 bg-inverse transition-opacity duration-500", on ? "opacity-60 lg:opacity-45" : "opacity-60 lg:opacity-75")} />
            <span aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-gradient-to-t from-inverse via-inverse/70 to-transparent" />

            {/* Folded state (desktop, not the open panel): the letter, then the name written across, bottom left */}
            <div aria-hidden className={cn("absolute inset-0 hidden flex-col justify-between p-5 transition-opacity duration-300 lg:flex", on ? "pointer-events-none opacity-0" : "opacity-100")}>
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand text-xl font-bold text-on-accent">{d.letter}</span>
              <span className="text-xl font-semibold leading-tight tracking-tight [text-wrap:balance] hyphens-auto">{d.short}</span>
            </div>

            {/* Open state: always shown below lg */}
            <div className={cn("relative flex min-h-[28rem] flex-col justify-between gap-6 p-5 transition-opacity duration-500 sm:p-8 lg:absolute lg:inset-0 lg:min-h-0 lg:min-w-[28rem] lg:p-8", on ? "lg:opacity-100 lg:delay-200" : "lg:pointer-events-none lg:opacity-0")}>
              <div className="flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand text-2xl font-bold text-on-accent">{d.letter}</span>
                <span className="text-small font-semibold uppercase tracking-[0.16em] text-inverse-foreground/80">{inside.length} {inside.length === 1 ? "service" : "services"}</span>
              </div>
              <div>
                <p className="text-small font-semibold uppercase tracking-[0.16em] text-brand">{d.tagline}</p>
                <h3 className="mt-3 max-w-[22ch] text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">
                  <Link href={`/divisions/${d.slug}`} onClick={() => track("category_selected", { division: d.name, from: "home" })} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">{d.name}</Link>
                </h3>
                <ul className="relative z-10 mt-4 flex flex-wrap gap-1.5 sm:mt-5 sm:gap-2" aria-label={`Services in ${d.name}`}>
                  {inside.map((t) => (
                    <li key={t.slug}><Link href={`/services/${t.slug}`} tabIndex={on ? 0 : -1} className="inline-flex min-h-9 items-center rounded-full border border-inverse-foreground/35 bg-inverse/40 px-3 text-[13px] sm:px-3.5 sm:text-[14px] font-medium backdrop-blur transition-colors hover:border-brand hover:bg-brand hover:text-on-accent">{t.name}</Link></li>
                  ))}
                </ul>
                <span aria-hidden className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand px-5 text-base font-semibold text-on-accent transition-transform duration-150 group-hover:translate-x-0.5">View this division <ArrowRight className="h-4 w-4" /></span>
              </div>
            </div>
            {/* Desktop: a thin bar fills over the 3 seconds the panel stays open, so it is clear when the next one opens */}
            {on && auto && <motion.span aria-hidden key={`bar-${active}`} className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-1 origin-left bg-brand lg:block" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: TURN_MS / 1000, ease: "linear" }} />}
          </li>
        );
      })}
    </motion.ul>
    {/* Phones: where you are in the row, and a tap target for each card */}
    <div className="mt-4 flex justify-center gap-2 lg:hidden" role="group" aria-label="Choose a division">
      {DIVISIONS.map((d, i) => (
        <button key={d.slug} type="button" onClick={() => goTo(i)} aria-label={`Show ${d.name}`} aria-current={page === i} className="flex h-6 items-center px-1">
          <span className={cn("block h-1.5 rounded-full transition-all duration-300", page === i ? "w-8 bg-primary" : "w-3 bg-border-strong")} />
        </button>
      ))}
    </div>
    </div>
    </div>
  );
}

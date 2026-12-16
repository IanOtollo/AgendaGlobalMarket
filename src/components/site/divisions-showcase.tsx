"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { DIVISIONS } from "@/content/divisions";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { useTrades } from "./providers";

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * The four divisions as tall photo panels. From `lg` they sit side by side and the one you point at (or tab to) widens to show its tagline,
 * its services and the button; the others fold down to a letter and a vertical name. Below `lg` they stack as full-photo cards with
 * everything visible. Each whole panel opens its division page; the service links sit above that link.
 */
export function DivisionsShowcase() {
  const trades = useTrades();
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  return (
    <motion.ul className="mt-10 flex flex-col gap-4 lg:h-[34rem] lg:flex-row lg:gap-3"
      initial={reduce ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.6, ease }}>
      {DIVISIONS.map((d, i) => {
        const on = active === i;
        const inside = trades.filter((t) => d.trades.includes(t.name));
        return (
          <li key={d.slug} onMouseEnter={() => setActive(i)} onFocusCapture={() => setActive(i)}
            className={cn("on-dark group relative isolate min-h-[30rem] overflow-hidden rounded-3xl bg-inverse text-inverse-foreground lg:min-h-0 lg:basis-0",
              reduce ? "" : "lg:transition-[flex-grow] lg:duration-[650ms] lg:ease-[cubic-bezier(0.16,1,0.3,1)]", on ? "lg:grow-[3.6]" : "lg:grow-[1]")}>
            <Image src={d.image} alt="" fill sizes="(min-width: 1024px) 40vw, 100vw" className={cn("-z-10 object-cover transition-transform duration-700 ease-ui", on ? "lg:scale-105" : "lg:scale-100")} />
            {/* Navy wash: keeps white words readable, lighter on the open panel so the photo shows */}
            <span aria-hidden className={cn("absolute inset-0 -z-10 bg-inverse transition-opacity duration-500", on ? "opacity-60 lg:opacity-45" : "opacity-60 lg:opacity-75")} />
            <span aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-gradient-to-t from-inverse via-inverse/70 to-transparent" />

            {/* Folded state (desktop, not the open panel): the letter and a vertical name */}
            <div aria-hidden className={cn("absolute inset-0 hidden flex-col items-center justify-between py-6 transition-opacity duration-300 lg:flex", on ? "pointer-events-none opacity-0" : "opacity-100")}>
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand text-xl font-bold text-on-accent">{d.letter}</span>
              <span className="text-xl font-semibold tracking-wide [text-orientation:mixed] [writing-mode:vertical-rl] rotate-180">{d.short}</span>
            </div>

            {/* Open state: always shown below lg */}
            <div className={cn("absolute inset-0 flex flex-col justify-between p-6 transition-opacity duration-500 sm:p-8 lg:min-w-[28rem]", on ? "lg:opacity-100 lg:delay-200" : "lg:pointer-events-none lg:opacity-0")}>
              <div className="flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand text-2xl font-bold text-on-accent">{d.letter}</span>
                <span className="text-small font-semibold uppercase tracking-[0.16em] text-inverse-foreground/80">{inside.length} {inside.length === 1 ? "service" : "services"}</span>
              </div>
              <div>
                <p className="text-small font-semibold uppercase tracking-[0.16em] text-brand">{d.tagline}</p>
                <h3 className="mt-3 max-w-[18ch] text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                  <Link href={`/divisions/${d.slug}`} onClick={() => track("category_selected", { division: d.name, from: "home" })} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">{d.name}</Link>
                </h3>
                <ul className="relative z-10 mt-5 flex flex-wrap gap-2" aria-label={`Services in ${d.name}`}>
                  {inside.map((t) => (
                    <li key={t.slug}><Link href={`/services/${t.slug}`} tabIndex={on ? 0 : -1} className="inline-flex min-h-9 items-center rounded-full border border-inverse-foreground/35 bg-inverse/40 px-3.5 text-[14px] font-medium backdrop-blur transition-colors hover:border-brand hover:bg-brand hover:text-on-accent">{t.name}</Link></li>
                  ))}
                </ul>
                <span aria-hidden className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand px-5 text-base font-semibold text-on-accent transition-transform duration-150 group-hover:translate-x-0.5">View this division <ArrowRight className="h-4 w-4" /></span>
              </div>
            </div>
          </li>
        );
      })}
    </motion.ul>
  );
}

"use client";
import { useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, BadgeCheck, Building2, CalendarClock, FileText, MapPin, MessageCircle, Sparkles, Star } from "lucide-react";
import { tradeBySlug, iconOf } from "@/lib/trades";
import { distanceKm } from "@/lib/geo";
import { digits } from "@/lib/utils";
import { track } from "@/lib/analytics";
import { Button, ButtonLink } from "@/components/ds/button";
import { Container, Highlight, Section } from "@/components/ds/primitives";
import { ProCard, ProGrid } from "./pro-card";
import { useLocation, useSiteData, useSiteUi, useTrades } from "./providers";
import { SearchBox } from "./search-box";
import { ReviewDeck, type DeckReview } from "./review-deck";
import dynamic from "next/dynamic";

// The map library is large: it loads in its own chunk, after the page, and only on screens that show it.
const HeroMap = dynamic(() => import("./hero-map").then((m) => m.HeroMap), { ssr: false, loading: () => <div className="w-full md:max-w-[28rem]"><div className="aspect-[10/7] animate-pulse rounded-3xl bg-muted" /></div> });

const ease = [0.16, 1, 0.3, 1] as const;
const reveal = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } };
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };

/** Wraps a block so it eases in once as it scrolls into view (static for reduced motion). */
function Reveal({ children, className, as = "div" }: { children: React.ReactNode; className?: string; as?: "div" | "ul" | "ol" }) {
  const reduce = useReducedMotion();
  const M = motion[as];
  return <M className={className} variants={stagger} initial={reduce ? "show" : "hidden"} whileInView="show" viewport={{ once: true, margin: "-80px" }}>{children}</M>;
}
const Item = ({ children, className, as = "div" }: { children: React.ReactNode; className?: string; as?: "div" | "li" }) => {
  const M = motion[as];
  return <M className={className} variants={reveal}>{children}</M>;
};

/** Small numbered label above each section: one consistent, formal rhythm down the page. */
function Label({ n, children }: { n: string; children: React.ReactNode }) {
  return <p className="flex items-center gap-3 text-small font-semibold uppercase tracking-[0.16em] text-muted-foreground"><span className="tabular-nums text-foreground">{n}</span><span aria-hidden className="h-px w-8 bg-border-strong" />{children}</p>;
}

/** The opening: the brand statement, the search, the two ways in, and the map of verified professionals. */
export function HomeHero() {
  const loc = useLocation();
  const { pros } = useSiteData();
  const { setHeroSearchVisible } = useSiteUi();
  const searchWrap = useRef<HTMLDivElement>(null);

  // Hands the search over to the header once the hero search scrolls out of view.
  useEffect(() => {
    const el = searchWrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setHeroSearchVisible(e.isIntersecting), { rootMargin: "-64px 0px 0px 0px" });
    io.observe(el);
    return () => { io.disconnect(); setHeroSearchVisible(false); };
  }, [setHeroSearchVisible]);

  return (
    <Section className="!py-12 md:!py-16 lg:!py-20">
      <Container className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        <div>
          <h1 className="text-display">
            <span className="block">Your property.</span>
            <span className="block">Our responsibility.</span>
            <span className="mt-1 block"><Highlight className="inline-block !py-0 leading-[1.1]">Done right.</Highlight></span>
          </h1>
          <p className="mt-6 max-w-[34rem] text-xl leading-relaxed text-muted-foreground">Everything your property needs. One trusted partner.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="#professionals" variant="primary" size="lg" onClick={() => track("hero_cta_clicked", { cta: "find_professional" })}>Find a professional</ButtonLink>
            <ButtonLink href="/request-a-quote" variant="accent" size="lg" onClick={() => track("hero_cta_clicked", { cta: "request_quote" })}>Request a quote</ButtonLink>
          </div>
          <div ref={searchWrap} className="mt-8 max-w-2xl"><SearchBox variant="hero" /></div>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-medium">
            {["Verified professionals", "Quoted before work starts", "One accountable office"].map((t) => (
              <li key={t} className="flex items-center gap-2"><BadgeCheck className="h-5 w-5 text-verified" aria-hidden />{t}</li>
            ))}
          </ul>
        </div>
        <div>
          <HeroMap />
          <p className="mt-4 max-w-[28rem] text-[15px] leading-relaxed text-muted-foreground">
            {loc.hasLocation && loc.area ? `Showing verified professionals around ${loc.area.name}.` : pros.length ? `${pros.length} verified ${pros.length === 1 ? "professional" : "professionals"} across Nairobi. Choose your area on the map to see who is nearest.` : "Choose your area on the map to see who is nearest."}
          </p>
        </div>
      </Container>
    </Section>
  );
}

/** The brand positioning, stated plainly: three promises, each backed by something the service actually does. */
export function Positioning() {
  const trades = useTrades();
  const parts = [
    ["One partner", "One office coordinates every job, so you never chase contractors or compare strangers."],
    ["Every property need", `${trades.length} services, from plumbing and electrics to pest control, cleaning and moving, under one roof.`],
    ["Professional service", "Verified professionals, a price agreed first, and a record of every job."],
  ];
  return (
    <section className="on-dark bg-inverse py-16 text-inverse-foreground md:py-24" aria-labelledby="pos-h">
      <Container>
        <h2 id="pos-h" className="sr-only">One partner. Every property need. Professional service.</h2>
        <Reveal as="ul" className="grid gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-inverse-foreground/15">
          {parts.map(([t, d]) => (
            <Item as="li" key={t} className="md:px-10 md:first:pl-0 md:last:pr-0">
              <p className="text-3xl font-semibold uppercase leading-tight tracking-tight sm:text-4xl">{t}<span className="text-brand">.</span></p>
              <p className="mt-4 max-w-[34ch] text-base leading-relaxed text-inverse-foreground/75">{d}</p>
            </Item>
          ))}
        </Reveal>
      </Container>
    </section>
  );
}

/** Every service as a numbered index: formal, quick to scan, every row clickable. */
export function ServicesGrid() {
  const trades = useTrades();
  const { pros } = useSiteData();
  return (
    <Section className="!pb-12 md:!pb-16" aria-labelledby="svc-h">
      <Container>
        <Label n="01">Services</Label>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="svc-h" className="text-h2">Everything your property needs</h2>
            <p className="mt-3 max-w-[56ch] text-lg text-muted-foreground">{trades.length} services, one office. Choose one to see what it covers and request a quotation.</p>
          </div>
          <Link href="/request-a-quote" className="inline-flex min-h-11 items-center gap-1.5 text-base font-semibold underline-offset-4 hover:underline">Not sure which? Request a quote <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </div>
        <ol className="mt-10 grid grid-cols-2 gap-x-4 border-t-2 border-foreground sm:gap-x-8 md:gap-x-14">
          {trades.map((t, i) => {
            const n = pros.filter((p) => p.category === t.name).length;
            const Icon = iconOf(t.icon);
            return (
              <li key={t.slug} className="relative">
                <Link href={`/services/${t.slug}`} onClick={() => track("category_selected", { trade: t.name, from: "home_index" })}
                  className="group flex h-full flex-col gap-1.5 border-b border-border py-4 pr-7 transition-colors duration-150 hover:bg-muted sm:grid sm:grid-cols-[2.25rem_1fr_auto] sm:items-start sm:gap-x-4 sm:gap-y-0 sm:py-5 sm:pr-0 md:-mx-3 md:px-3">
                  <span className="text-small font-semibold tabular-nums text-muted-foreground sm:pt-1">{String(i + 1).padStart(2, "0")}</span>
                  <span className="min-w-0">
                    <span className="flex items-start gap-2 text-[15px] font-semibold leading-snug sm:items-center sm:text-lg"><Icon className="mt-0.5 hidden h-5 w-5 shrink-0 text-muted-foreground sm:mt-0 sm:block" strokeWidth={1.5} aria-hidden />{t.name}</span>
                    <span className="mt-1 hidden max-w-[46ch] text-[15px] leading-relaxed text-muted-foreground sm:block">{t.blurb}</span>
                    <span className="block text-small text-muted-foreground sm:mt-1.5">{n} verified {n === 1 ? "pro" : "pros"}<span className="hidden sm:inline"> in our network</span></span>
                  </span>
                  <ArrowUpRight className="absolute right-0 top-4 h-4 w-4 text-muted-foreground transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground sm:static sm:mt-1 sm:h-5 sm:w-5" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ol>
      </Container>
    </Section>
  );
}

const PROCESS = [
  ["Tell us what you need", "Choose the service, say where the job is, describe it and add photographs."],
  ["We assess and quote", "The office reviews the job and sends you a quotation. Nothing starts until you agree."],
  ["We assign a verified professional", "Matched by trade, area and availability. You never negotiate with a stranger."],
  ["The work is done and documented", "The professional records the service and any parts, and you sign off the report."],
  ["You rate it, and we stand behind it", "Rate the completed job. If anything is not right, the office puts it right."],
];

/** The point of difference from a directory, as a sequence a customer can follow. */
export function ManagedProcess() {
  return (
    <Section className="border-y border-border bg-muted" aria-labelledby="proc-h">
      <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Label n="03">How it works</Label>
          <h2 id="proc-h" className="mt-4 text-h2">Managed, not matched.</h2>
          <p className="mt-4 max-w-[40ch] text-lg leading-relaxed text-muted-foreground">This is not a directory where you search, call strangers and negotiate. You tell us what you need; we coordinate the whole job and answer for it.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/request-a-quote" variant="accent" size="lg">Request a quote</ButtonLink>
            <ButtonLink href="/how-it-works" variant="secondary" size="lg">How it works</ButtonLink>
          </div>
        </div>
        <Reveal as="ol" className="space-y-0">
          {PROCESS.map(([t, d], i) => (
            <Item as="li" key={t} className="relative flex gap-5 pb-9 last:pb-0">
              {i < PROCESS.length - 1 && <span aria-hidden className="absolute left-5 top-12 h-[calc(100%-2.75rem)] w-px bg-border-strong" />}
              <span aria-hidden className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-base font-semibold text-on-accent">{i + 1}</span>
              <div className="pt-1"><h3 className="text-lg font-semibold">{t}</h3><p className="mt-1.5 max-w-[52ch] text-base leading-relaxed text-muted-foreground">{d}</p></div>
            </Item>
          ))}
        </Reveal>
      </Container>
    </Section>
  );
}

/** Trade rail filters the list in place and keeps the URL (?trade=) in step. Verified professionals only. */
export function HomeResults() {
  const sp = useSearchParams();
  const { pros } = useSiteData();
  const trades = useTrades();
  const loc = useLocation();
  const trade = tradeBySlug(trades, sp.get("trade") ?? "")?.name ?? null;

  const rows = useMemo(() => {
    const list = pros.filter((p) => !trade || p.category === trade).map((p) => ({ p, km: loc.coords ? distanceKm(loc.coords, p) : null }));
    return list.sort((a, b) => (a.km != null && b.km != null ? a.km - b.km : b.p.rating.avg - a.p.rating.avg || b.p.years - a.p.years));
  }, [pros, trade, loc.coords]);

  const seeAll = trade ? `/services/${tradeBySlug(trades, sp.get("trade") ?? "")?.slug}${loc.area ? `?area=${loc.area.slug}` : ""}` : `/services${loc.area ? `?area=${loc.area.slug}` : ""}`;

  return (
    <>
      <Section id="professionals" className="scroll-mt-16 !pb-6 md:!pb-8">
        <Container>
          <div className="max-w-3xl">
            <Label n="04">Our verified network</Label>
            <h2 className="mt-4 text-h2">The professionals we send to your property</h2>
            <p className="mt-4 max-w-[56ch] text-lg leading-relaxed text-muted-foreground">Every professional below has been vetted and verified by the office. You do not choose between strangers or negotiate a price: you request a service and we assign the right person. Browse the network to see who we work with.</p>
            <ul className="mt-6 space-y-2 text-base">
              {["Vetted before they are listed", "Assigned by us, matched to your job and area", "Rated only by customers whose job was completed"].map((t) => <li key={t} className="flex items-center gap-2.5"><BadgeCheck className="h-5 w-5 shrink-0 text-verified" aria-hidden />{t}</li>)}
            </ul>
          </div>
        </Container>
      </Section>
      <Section className="!pt-6 md:!pt-8" id="pros-near-you">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h3 className="text-h3">{loc.hasLocation && loc.area ? `${trade ?? "Professionals"} near ${loc.area.name}` : `Top-rated${trade ? ` ${trade.toLowerCase()}` : ""} professionals in our network`}</h3>
              {!loc.hasLocation && (
                <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-muted-foreground">
                  <MapPin className="h-4 w-4" aria-hidden /> Show professionals closest to you
                  <Button variant="secondary" onClick={() => { loc.openSheet(); }}>Use my location</Button>
                </p>
              )}
            </div>
            {rows.length > 8 && <Link href={seeAll} className="inline-flex min-h-11 items-center gap-1.5 text-base font-semibold underline-offset-4 hover:underline">See all {rows.length} professionals{loc.area ? ` near ${loc.area.name}` : ""} <ArrowRight className="h-4 w-4" aria-hidden /></Link>}
          </div>
          <div className="mt-8" aria-live="polite">
            {rows.length > 0 ? <ProGrid>{rows.slice(0, 8).map(({ p, km }) => <ProCard key={p.ref} pro={p} km={km} />)}</ProGrid> : (
              <p className="rounded-card border border-dashed border-border-strong px-6 py-12 text-center text-base text-muted-foreground">No verified professionals are listed for this service yet. Request a quote and the office will arrange one.</p>
            )}
          </div>
          {rows.length <= 8 && rows.length > 0 && <div className="mt-8"><ButtonLink href={seeAll} variant="secondary">Browse all services <ArrowRight className="h-4 w-4" aria-hidden /></ButtonLink></div>}
        </Container>
      </Section>
    </>
  );
}

/** Dark band. Only statements that are true of how the service works today; no figures. */
export function TrustBand() {
  const points = [
    [BadgeCheck, "Verified before listed", "The office vets every professional. Nobody appears on this site, or is sent to your property, until they have been verified."],
    [FileText, "Quoted before work starts", "You get the price in advance. If the job needs more, you are told first."],
    [Building2, "One accountable office", "One number, one point of contact. If something goes wrong, we are the ones who answer for it."],
    [CalendarClock, "Scheduled without clashes", "Professionals are booked so that one person is never in two places at once."],
    [Star, "Honest ratings", "Only customers whose job was completed can leave a rating."],
  ] as const;
  return (
    <section className="on-dark bg-inverse py-16 text-inverse-foreground md:py-24" aria-labelledby="trust-h">
      <Container>
        <p className="flex items-center gap-3 text-small font-semibold uppercase tracking-[0.16em] text-inverse-foreground/70"><span className="tabular-nums text-brand">05</span><span aria-hidden className="h-px w-8 bg-inverse-foreground/30" />Standards</p>
        <h2 id="trust-h" className="mt-4 max-w-[22ch] text-h2">Standards you can hold us to</h2>
        <Reveal as="ul" className="mt-12 grid gap-x-8 gap-y-10 border-t border-inverse-foreground/20 pt-10 sm:grid-cols-2 lg:grid-cols-5">
          {points.map(([Icon, t, d]) => (
            <Item as="li" key={t}><Icon className="h-7 w-7 text-brand" strokeWidth={1.5} aria-hidden /><h3 className="mt-4 text-lg font-semibold">{t}</h3><p className="mt-2 text-[15px] leading-relaxed text-inverse-foreground/75">{d}</p></Item>
          ))}
        </Reveal>
      </Container>
    </section>
  );
}

/** A separate door for the people who manage many properties. */
export function CorporateBand() {
  const who = ["Apartment managers", "Embassies & diplomatic missions", "Corporate offices", "Hotels", "Commercial property owners", "Institutions"];
  const what = ["Scheduled maintenance", "Preventive maintenance", "Annual service contracts", "Cleaning", "Specialised property care"];
  return (
    <Section className="!pt-0" aria-labelledby="corp-h">
      <Container>
        <div className="overflow-hidden rounded-3xl border border-border bg-card">
          <div className="grid lg:grid-cols-[1.1fr_0.9fr]">
            <div className="p-8 sm:p-12">
              <Label n="02">For organisations</Label>
              <h2 id="corp-h" className="mt-4 max-w-[22ch] text-h2">Corporate & Property Management Solutions</h2>
              <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-muted-foreground">One partner for every maintenance need across your properties, with the coordination and accountability a portfolio requires.</p>
              <ul className="mt-6 flex flex-wrap gap-2">{who.map((w) => <li key={w} className="rounded-full border border-border-strong px-3.5 py-1.5 text-[14px] font-medium">{w}</li>)}</ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/corporate" variant="primary" size="lg" onClick={() => track("corporate_cta_clicked", { from: "home" })}>Explore corporate solutions <ArrowRight className="h-5 w-5" aria-hidden /></ButtonLink>
                <ButtonLink href="/corporate#enquire" variant="secondary" size="lg">Discuss your properties</ButtonLink>
              </div>
            </div>
            <div className="on-dark flex flex-col justify-center bg-inverse p-8 text-inverse-foreground sm:p-12">
              <p className="flex items-center gap-2 text-small font-semibold uppercase tracking-wide text-inverse-foreground/70"><Sparkles className="h-4 w-4 text-brand" aria-hidden />What we provide</p>
              <ul className="mt-5 divide-y divide-inverse-foreground/15">
                {what.map((w) => <li key={w} className="flex items-center gap-3 py-3.5 text-lg font-medium"><BadgeCheck className="h-5 w-5 shrink-0 text-brand" aria-hidden />{w}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}

/** Real review text only, shown as a fanned deck of cards. Hidden entirely until there are enough reviews. */
export function SocialProof() {
  const { pros } = useSiteData();
  const items = useMemo<DeckReview[]>(() => {
    // One good review per professional, spread across different services first, newest first. Real reviews only.
    const pool = pros.flatMap((p) => p.reviews.filter((r) => r.stars >= 4 && r.comment.length >= 20 && r.comment.length <= 200).slice(0, 1).map((r) => ({ r, p })))
      .sort((a, b) => b.r.month.localeCompare(a.r.month) || a.p.slug.localeCompare(b.p.slug));
    const seen = new Set<string>(), picked: typeof pool = [];
    for (const x of pool) if (!seen.has(x.p.category) && picked.length < 7) { seen.add(x.p.category); picked.push(x); }
    for (const x of pool) if (picked.length < 7 && !picked.includes(x)) picked.push(x);
    return picked.map(({ r, p }, i) => ({ id: `${p.slug}-${i}`, stars: r.stars, comment: r.comment, proName: p.name, proSlug: p.slug, category: p.category }));
  }, [pros]);
  if (items.length < 3) return null;
  return (
    <Section className="overflow-hidden border-t border-border" aria-labelledby="proof-h">
      <Container>
        <div className="text-center">
          <h2 id="proof-h" className="text-h2">What customers say</h2>
          <p className="mx-auto mt-3 max-w-[48ch] text-lg text-muted-foreground">Ratings from completed jobs only. Tap a card to read it.</p>
        </div>
        <div className="mt-10"><ReviewDeck items={items} /></div>
      </Container>
    </Section>
  );
}

export function BecomeProBand() {
  return (
    <Section className="border-y border-border bg-muted">
      <Container className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <h2 className="text-h2">Are you a skilled professional?</h2>
          <p className="mt-4 max-w-[52ch] text-lg text-muted-foreground">Apply to join the <Highlight>One Agenda Global Market</Highlight> network. We vet you, verify you, and bring you the jobs.</p>
          <div className="mt-8"><ButtonLink href="/become-a-pro" variant="primary" size="lg" onClick={() => track("pro_apply_clicked", { from: "home" })}>Apply to join</ButtonLink></div>
        </div>
        <ul className="space-y-4 text-base">
          {["Jobs booked for you through one office", "Scheduling handled so your days do not clash", "A verified, rated public profile customers can trust"].map((t) => (
            <li key={t} className="flex gap-3"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" aria-hidden />{t}</li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}

export function FinalCta() {
  const { settings } = useSiteData();
  const wa = `https://wa.me/${digits(settings.adminPhone)}?text=${encodeURIComponent("Hi, I'd like help with my property.")}`;
  return (
    <Section>
      <Container className="max-w-3xl text-center">
        <h2 className="text-h1">One partner. <Highlight className="inline-block leading-[1.1]">Every property need.</Highlight></h2>
        <p className="mx-auto mt-4 max-w-[48ch] text-lg text-muted-foreground">Tell us what your property needs, and the office takes it from there.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/request-a-quote" variant="accent" size="lg">Request a quote</ButtonLink>
          <ButtonLink href="#professionals" variant="secondary" size="lg">Find a professional</ButtonLink>
        </div>
        {settings.adminPhone && <div className="mt-6"><ButtonLink href={wa} external variant="link"><MessageCircle className="h-4 w-4" aria-hidden /> Or message us on WhatsApp</ButtonLink></div>}
      </Container>
    </Section>
  );
}

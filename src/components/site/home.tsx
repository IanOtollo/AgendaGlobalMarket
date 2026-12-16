"use client";
import { useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Award, BadgeCheck, Building2, CalendarClock, Clock, FileText, HardHat, LayoutGrid, MessageCircle, Sparkles, Star, ThumbsUp } from "lucide-react";
import { tradeBySlug, iconOf } from "@/lib/trades";
import { digits } from "@/lib/utils";
import { track } from "@/lib/analytics";
import { ButtonLink } from "@/components/ds/button";
import { Container, Highlight, Section } from "@/components/ds/primitives";
import { COPY, DIVISIONS } from "@/content/divisions";
import { ProCard, ProGrid } from "./pro-card";
import { useSiteData, useSiteUi, useTrades } from "./providers";
import { SearchBox } from "./search-box";
import { ReviewDeck, type DeckReview } from "./review-deck";
import { HeroSlideshow } from "./hero-slideshow";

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

/** The opening: the brand statement, the two ways in, the promise about who we send, and a slideshow of the work. */
export function HomeHero() {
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
    <>
      <HeroSlideshow>
        <div className="max-w-2xl">
          <h1 className="text-display">
            <span className="block">Your property.</span>
            <span className="block">Our responsibility.</span>
            <span className="mt-1 block"><Highlight className="inline-block !py-0 leading-[1.1]">Done right.</Highlight></span>
          </h1>
          <p className="mt-4 max-w-[34rem] text-lg leading-relaxed text-inverse-foreground/85 sm:mt-6 sm:text-xl">Everything your home and property need. One trusted partner.</p>
          <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
            <ButtonLink href="/request-a-quote" variant="accent" size="lg" onClick={() => track("hero_cta_clicked", { cta: "book_a_pro" })}>Book a PRO</ButtonLink>
            <ButtonLink href="/request-a-quote?mode=book" variant="secondary" size="lg" className="!border-inverse-foreground/60 !bg-transparent !text-inverse-foreground hover:!bg-inverse-foreground/15" onClick={() => track("hero_cta_clicked", { cta: "make_a_booking" })}>Make a Booking</ButtonLink>
          </div>
          <p className="mt-6 flex items-start gap-3 rounded-2xl border border-inverse-foreground/25 bg-inverse/60 p-4 text-[14px] leading-relaxed backdrop-blur sm:text-[15px]">
            <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden />
            <span>We only send verified and registered pros to your house and property. Our staff always carry their original ID and official employment badge and uniform.</span>
          </p>
        </div>
      </HeroSlideshow>
      <Section className="border-b border-border !py-8 md:!py-10">
        <Container>
          <div ref={searchWrap} className="max-w-2xl"><SearchBox variant="hero" /></div>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-medium">
            {["Verified professionals", "Quoted before work starts", "One accountable office"].map((t) => (
              <li key={t} className="flex items-center gap-2"><BadgeCheck className="h-5 w-5 text-verified" aria-hidden />{t}</li>
            ))}
          </ul>
        </Container>
      </Section>
    </>
  );
}

/** The client's own opening statement (About Us), word for word. */
export function Positioning() {
  const a = COPY.about;
  return (
    <section className="on-dark bg-inverse py-16 text-inverse-foreground md:py-24" aria-labelledby="pos-h">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <Reveal><Item><h2 id="pos-h" className="text-h1">{a.heading}</h2></Item></Reveal>
        <Reveal className="space-y-5">
          {a.paragraphs.map((t) => <Item key={t}><p className="max-w-[60ch] text-lg leading-relaxed text-inverse-foreground/80">{t}</p></Item>)}
          <Item><p className="text-xl font-semibold text-brand">{a.closing}</p></Item>
        </Reveal>
      </Container>
    </section>
  );
}

/**
 * The four service divisions. One card each, all built the same way so they scan quickly: photo, letter, name, the client's tagline, the
 * services inside as links (each goes straight to that service), and one clear button. The whole card opens the division page.
 */
export function ServicesGrid() {
  const trades = useTrades();
  return (
    <Section className="!pb-12 md:!pb-16" aria-labelledby="svc-h">
      <Container>
        <Label n="01">Our services</Label>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="svc-h" className="text-h2">Every home and property need</h2>
            <p className="mt-3 max-w-[60ch] text-lg text-muted-foreground">{COPY.servicesIntro}</p>
          </div>
          <Link href="/request-a-quote" className="inline-flex min-h-11 items-center gap-1.5 text-base font-semibold underline-offset-4 hover:underline">Not sure which? Request a quote <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </div>
        <Reveal as="ul" className="mt-10 grid gap-5 sm:gap-6 md:grid-cols-2">
          {DIVISIONS.map((d) => {
            const inside = trades.filter((t) => d.trades.includes(t.name));
            return (
              <Item as="li" key={d.slug} className="flex">
                <article className="group relative flex w-full flex-col overflow-hidden rounded-card border border-border bg-card transition duration-240 ease-ui hover:-translate-y-0.5 hover:shadow-hover focus-within:shadow-hover">
                  <div className="relative aspect-[16/9] overflow-hidden bg-inverse sm:aspect-[2/1]">
                    <Image src={d.image} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-500 ease-ui group-hover:scale-[1.04]" />
                    <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-inverse/85 via-inverse/20 to-transparent" />
                    <span aria-hidden className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-brand text-lg font-bold text-on-accent shadow-sm">{d.letter}</span>
                    <p className="absolute inset-x-4 bottom-3 text-[15px] font-medium leading-snug text-inverse-foreground sm:text-base">{d.tagline}</p>
                  </div>
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <h3 className="text-h3">
                      <Link href={`/divisions/${d.slug}`} onClick={() => track("category_selected", { division: d.name, from: "home" })} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">{d.name}</Link>
                    </h3>
                    <p className="mt-4 text-small font-semibold uppercase tracking-wide text-muted-foreground">{inside.length} {inside.length === 1 ? "service" : "services"}</p>
                    <ul className="relative z-10 mt-2 flex flex-wrap gap-2" aria-label={`Services in ${d.name}`}>
                      {inside.map((t) => (
                        <li key={t.slug}><Link href={`/services/${t.slug}`} className="inline-flex min-h-9 items-center rounded-full border border-border bg-muted px-3 text-[14px] font-medium transition-colors hover:border-primary hover:bg-card">{t.name}</Link></li>
                      ))}
                    </ul>
                    <p className="mt-auto flex items-center gap-1.5 pt-6 text-base font-semibold" aria-hidden>
                      View this division<ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
                    </p>
                  </div>
                </article>
              </Item>
            );
          })}
        </Reveal>
      </Container>
    </Section>
  );
}

const PROCESS = [
  ["Tell us what you need", "Choose the service, say where the job is, describe it and add photographs."],
  ["We assess and quote", "The office reviews the job and sends you a quotation. Nothing starts until you agree."],
  ["We assign a verified professional", "Matched by trade and availability. You never negotiate with a stranger."],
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
  const trade = tradeBySlug(trades, sp.get("trade") ?? "")?.name ?? null;

  const rows = useMemo(() => {
    const list = pros.filter((p) => !trade || p.category === trade).map((p) => ({ p }));
    return list.sort((a, b) => b.p.rating.avg - a.p.rating.avg || b.p.years - a.p.years);
  }, [pros, trade]);

  const seeAll = trade ? `/services/${tradeBySlug(trades, sp.get("trade") ?? "")?.slug}` : "/services";

  return (
    <>
      <Section id="professionals" className="scroll-mt-16 !pb-6 md:!pb-8">
        <Container>
          <div className="max-w-3xl">
            <Label n="04">Our verified network</Label>
            <h2 className="mt-4 text-h2">The professionals we send to your property</h2>
            <p className="mt-4 max-w-[56ch] text-lg leading-relaxed text-muted-foreground">Every professional below has been vetted and verified by the office. You do not choose between strangers or negotiate a price: you request a service and we assign the right person. Browse the network to see who we work with.</p>
            <ul className="mt-6 space-y-2 text-base">
              {["Vetted before they are listed", "Assigned by us, matched to your job", "Rated only by customers whose job was completed"].map((t) => <li key={t} className="flex items-center gap-2.5"><BadgeCheck className="h-5 w-5 shrink-0 text-verified" aria-hidden />{t}</li>)}
            </ul>
          </div>
        </Container>
      </Section>
      <Section className="!pt-6 md:!pt-8" id="pros-near-you">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h3 className="text-h3">{`Top-rated${trade ? ` ${trade.toLowerCase()}` : ""} professionals in our network`}</h3>
            </div>
            {rows.length > 8 && <Link href={seeAll} className="inline-flex min-h-11 items-center gap-1.5 text-base font-semibold underline-offset-4 hover:underline">See all {rows.length} professionals <ArrowRight className="h-4 w-4" aria-hidden /></Link>}
          </div>
          <div className="mt-8" aria-live="polite">
            {rows.length > 0 ? <ProGrid>{rows.slice(0, 8).map(({ p }) => <ProCard key={p.ref} pro={p} />)}</ProGrid> : (
              <p className="rounded-card border border-dashed border-border-strong px-6 py-12 text-center text-base text-muted-foreground">No verified professionals are listed for this service yet. Request a quote and the office will arrange one.</p>
            )}
          </div>
          {rows.length <= 8 && rows.length > 0 && <div className="mt-8"><ButtonLink href={seeAll} variant="secondary">Browse all services <ArrowRight className="h-4 w-4" aria-hidden /></ButtonLink></div>}
        </Container>
      </Section>
    </>
  );
}

/** Why choose us: the client's five points, word for word. */
export function TrustBand() {
  const w = COPY.why;
  return (
    <section className="on-dark bg-inverse py-16 text-inverse-foreground md:py-24" aria-labelledby="trust-h">
      <Container>
        <p className="flex items-center gap-3 text-small font-semibold uppercase tracking-[0.16em] text-inverse-foreground/70"><span className="tabular-nums text-brand">02</span><span aria-hidden className="h-px w-8 bg-inverse-foreground/30" />{w.tagline}</p>
        <h2 id="trust-h" className="mt-4 max-w-[26ch] text-h2">{w.heading}</h2>
        <div className="mt-4 max-w-[64ch] space-y-2 text-lg text-inverse-foreground/75">{w.intro.map((t) => <p key={t}>{t}</p>)}</div>
        <Reveal as="ul" className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {w.points.map(([t, d], i) => {
            const Icon = [HardHat, LayoutGrid, Clock, Award, ThumbsUp][i] ?? BadgeCheck;
            return (
              <Item as="li" key={t} className="rounded-2xl border border-inverse-foreground/15 bg-inverse-foreground/[0.04] p-5">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-on-accent"><Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden /></span>
                <h3 className="mt-4 text-lg font-semibold">{t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-inverse-foreground/75">{d}</p>
              </Item>
            );
          })}
        </Reveal>
      </Container>
    </section>
  );
}

/** Who we serve, and the service commitment: the client's text, word for word. */
export function WhoAndCommitment() {
  const w = COPY.who, c = COPY.commitment;
  return (
    <Section aria-labelledby="who-h">
      <Container className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <Label n="03">Our clients</Label>
          <h2 id="who-h" className="mt-4 text-h2">{w.heading}</h2>
          <p className="mt-4 max-w-[56ch] text-lg text-muted-foreground">{w.intro}</p>
          <p className="mt-5 font-semibold">{w.lead}</p>
          <ul className="mt-3 space-y-2.5">{w.items.map((t) => <li key={t} className="flex gap-3 text-base"><BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-verified" aria-hidden />{t.replace(/\.$/, "")}</li>)}</ul>
          <p className="mt-6 max-w-[56ch] text-base text-muted-foreground">{w.closing}</p>
        </div>
        <div className="rounded-3xl border border-border bg-muted p-8 sm:p-10">
          <h2 className="text-h2">{c.heading}</h2>
          <p className="mt-3 text-xl font-semibold">{c.tagline}</p>
          <div className="mt-5 space-y-4 text-lg leading-relaxed text-muted-foreground">{c.paragraphs.map((t) => <p key={t}>{t}</p>)}</div>
        </div>
      </Container>
    </Section>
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
              <h2 id="corp-h" className="mt-4 max-w-[22ch] text-h2">Solutions for Corporate Clients</h2>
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
  const r = COPY.request;
  const wa = `https://wa.me/${digits(settings.adminPhone)}?text=${encodeURIComponent("Hi, I'd like help with my property.")}`;
  return (
    <Section aria-labelledby="req-h">
      <Container className="max-w-3xl text-center">
        <p className="text-small font-semibold uppercase tracking-[0.16em] text-muted-foreground">{r.heading}</p>
        <h2 id="req-h" className="mt-3 text-h1">{r.tagline}</h2>
        <div className="mx-auto mt-4 max-w-[52ch] space-y-2 text-lg text-muted-foreground">{r.body.map((t) => <p key={t}>{t}</p>)}</div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/request-a-quote?mode=book" variant="accent" size="lg" className="uppercase">Request a service</ButtonLink>
          <ButtonLink href="/request-a-quote" variant="primary" size="lg" className="uppercase">Get a quotation</ButtonLink>
          {settings.adminPhone && <ButtonLink href={wa} external variant="secondary" size="lg" className="uppercase"><MessageCircle className="h-5 w-5" aria-hidden /> Contact our team on WhatsApp</ButtonLink>}
        </div>
      </Container>
    </Section>
  );
}

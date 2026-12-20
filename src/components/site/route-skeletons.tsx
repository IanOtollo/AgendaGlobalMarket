"use client";
import { usePathname } from "next/navigation";
import { Skeleton, SkeletonLines } from "@/components/ui/skeleton";
import { Container, Section } from "@/components/ds/primitives";
import { ProCardSkeleton, ProGrid } from "./pro-card";

/*
 * Loading screens for the public site. Each one is built from the real page it stands in for (same sections, same columns, same
 * number of cards), so when the page arrives nothing jumps and nothing appears that the placeholder did not promise.
 * `SiteRouteSkeleton` picks the right one from the address being opened.
 */

const crumbs = <Skeleton className="h-4 w-52" />;

function Status({ children, label = "Loading" }: { children: React.ReactNode; label?: string }) {
  return <div role="status" aria-busy="true"><span className="sr-only">{label}</span>{children}</div>;
}

/** Breadcrumbs, a title, and a lead: the header most content pages start with (PageHero). */
function HeroSk({ button }: { button?: boolean }) {
  return (
    <Section className="border-b border-border !pb-12 !pt-8 md:!pt-12">
      <Container>
        {crumbs}
        <Skeleton className="mt-6 h-10 w-full max-w-xl sm:h-14" />
        <SkeletonLines lines={2} className="mt-5 max-w-[60ch]" />
        {button && <Skeleton className="mt-8 h-12 w-52 rounded-lg" />}
      </Container>
    </Section>
  );
}

/** A form card: a few labelled fields, like the quote, corporate and application forms. */
function FormSk({ tabs, fields = 4, area = true }: { tabs?: boolean; fields?: number; area?: boolean }) {
  return (
    <div className="space-y-6 rounded-card border border-border bg-card p-5 sm:p-8">
      {tabs && <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1"><Skeleton className="h-11 rounded-lg" /><Skeleton className="h-11 rounded-lg !bg-transparent" /></div>}
      {Array.from({ length: fields }, (_, i) => (
        <div key={i}><Skeleton className="h-4 w-28" /><Skeleton className="mt-2 h-12 w-full rounded-lg" /></div>
      ))}
      {area && <div><Skeleton className="h-4 w-20" /><Skeleton className="mt-2 h-28 w-full rounded-lg" /></div>}
      <div className="flex flex-wrap gap-3"><Skeleton className="h-12 w-48 rounded-lg" /><Skeleton className="h-12 w-52 rounded-lg" /></div>
    </div>
  );
}

/** The professionals area of a service or browse page: filters on the left from `lg`, the sort row, the search box, and a grid of cards. */
export function BrowseSkeleton({ cards = 12 }: { cards?: number }) {
  return (
    <div className="lg:grid lg:grid-cols-[17rem_1fr] lg:gap-10" aria-hidden>
      <aside className="hidden space-y-6 lg:block">
        <Skeleton className="h-6 w-24" />
        {[0, 1, 2, 3, 4].map((i) => <div key={i} className="space-y-3"><Skeleton className="h-4 w-20" /><Skeleton className="h-11 w-full rounded-lg" /></div>)}
      </aside>
      <div>
        <div className="flex items-center justify-between gap-3 lg:pt-0"><Skeleton className="h-7 w-56" /><Skeleton className="hidden h-11 w-40 rounded-lg lg:block" /></div>
        <Skeleton className="mt-4 h-12 w-full rounded-lg" />
        <Skeleton className="mt-4 h-12 w-full rounded-lg" />
        <ProGrid className="mt-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{Array.from({ length: cards }, (_, i) => <ProCardSkeleton key={i} />)}</ProGrid>
      </div>
    </div>
  );
}

/** The home page's "verified network" block: heading, location line and the eight top professionals. */
export function HomeResultsSkeleton() {
  return (
    <div aria-hidden>
      <Section className="scroll-mt-16 !pb-6 md:!pb-8">
        <Container>
          <Skeleton className="h-4 w-44" />
          <Skeleton className="mt-4 h-9 w-full max-w-lg" />
          <SkeletonLines lines={3} className="mt-4 max-w-[56ch]" />
          <div className="mt-6 space-y-2.5">{[0, 1, 2].map((i) => <div key={i} className="flex items-center gap-2.5"><Skeleton className="h-5 w-5 rounded-full" /><Skeleton className="h-4 w-64 max-w-full" /></div>)}</div>
        </Container>
      </Section>
      <Section className="!pt-6 md:!pt-8">
        <Container>
          <div className="flex items-end justify-between gap-4"><div className="space-y-3"><Skeleton className="h-7 w-72 max-w-full" /><Skeleton className="h-4 w-60" /></div><Skeleton className="hidden h-5 w-40 sm:block" /></div>
          <ProGrid className="mt-8">{Array.from({ length: 8 }, (_, i) => <ProCardSkeleton key={i} />)}</ProGrid>
        </Container>
      </Section>
    </div>
  );
}

/** Home: the hero (statement, buttons, search, map), the navy positioning band, then the 14-service index. */
function HomeSk() {
  return (
    <Status label="Loading the home page">
      <Section className="!py-12 md:!py-16 lg:!py-20">
        <Container className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div>
            <div className="space-y-3"><Skeleton className="h-12 w-[78%] sm:h-16 lg:h-[4.5rem]" /><Skeleton className="h-12 w-full sm:h-16 lg:h-[4.5rem]" /><Skeleton className="h-12 w-[52%] sm:h-16 lg:h-[4.5rem]" /></div>
            <Skeleton className="mt-6 h-6 w-full max-w-[34rem]" />
            <div className="mt-8 flex flex-wrap gap-3"><Skeleton className="h-12 w-44 rounded-lg" /><Skeleton className="h-12 w-40 rounded-lg" /></div>
            <Skeleton className="mt-8 h-16 w-full max-w-2xl rounded-2xl" />
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-5 w-44" />)}</div>
          </div>
          <div><div className="aspect-[10/7] w-full animate-pulse rounded-3xl bg-foreground/10 md:max-w-[28rem]" /><Skeleton className="mt-4 h-4 w-80 max-w-full" /><Skeleton className="mt-2 h-4 w-56" /></div>
        </Container>
      </Section>

      <section className="bg-inverse py-16 md:py-24" aria-hidden>
        <Container className="grid gap-10 md:grid-cols-3">
          {[0, 1, 2].map((i) => <div key={i}><Skeleton className="h-9 w-48 !bg-white/15" /><div className="mt-4 max-w-[34ch] space-y-2.5"><Skeleton className="h-3.5 w-full !bg-white/15" /><Skeleton className="h-3.5 w-full !bg-white/15" /><Skeleton className="h-3.5 w-2/3 !bg-white/15" /></div></div>)}
        </Container>
      </section>

      <Section>
        <Container>
          <Skeleton className="h-4 w-36" />
          <div className="mt-4 flex items-end justify-between gap-4"><div className="space-y-3"><Skeleton className="h-9 w-80 max-w-full" /><Skeleton className="h-5 w-[26rem] max-w-full" /></div><Skeleton className="hidden h-5 w-56 sm:block" /></div>
          <div className="mt-10 grid grid-cols-2 gap-x-4 border-t-2 border-foreground/15 sm:gap-x-8 md:gap-x-14">
            {Array.from({ length: 14 }, (_, i) => (
              <div key={i} className="flex items-start gap-3 border-b border-border py-4 sm:gap-4 sm:py-5">
                <Skeleton className="mt-1 h-4 w-6" />
                <div className="min-w-0 flex-1 space-y-2"><Skeleton className="h-5 w-3/4" /><Skeleton className="hidden h-4 w-full sm:block" /><Skeleton className="h-3.5 w-1/2" /></div>
              </div>
            ))}
          </div>
        </Container>
      </Section>
    </Status>
  );
}

/** /services and the area pages: title, the row of service tiles, then the browse area. */
function ServicesSk() {
  return (
    <Status label="Loading services">
      <Section className="!pb-8 !pt-8 md:!pt-12">
        <Container>
          {crumbs}
          <Skeleton className="mt-6 h-10 w-64 sm:h-14" />
          <Skeleton className="mt-4 h-5 w-full max-w-[60ch]" />
          <div className="mt-8 flex gap-3 overflow-hidden lg:grid lg:grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))]">
            {Array.from({ length: 14 }, (_, i) => <div key={i} className="w-36 shrink-0 overflow-hidden rounded-card border border-border lg:w-auto"><Skeleton className="aspect-[5/3] rounded-none" /><div className="space-y-2 p-2.5"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3.5 w-1/3" /></div></div>)}
          </div>
        </Container>
      </Section>
      <Section className="!pt-4 md:!pt-8"><Container><BrowseSkeleton /></Container></Section>
    </Status>
  );
}

/** One service: title and buttons, the "what we cover" list and photo, the request form, then the professionals. */
function ServiceSk() {
  return (
    <Status label="Loading this service">
      <Section className="!pb-8 !pt-8 md:!pt-12">
        <Container>
          {crumbs}
          <div className="mt-4 grid items-center gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:gap-14">
            <div>
              <Skeleton className="h-10 w-4/5 sm:h-14" />
              <Skeleton className="mt-4 h-5 w-full max-w-[60ch]" />
              <div className="mt-6 flex flex-wrap gap-3"><Skeleton className="h-12 w-40 rounded-lg" /><Skeleton className="h-12 w-48 rounded-lg" /></div>
              <Skeleton className="mt-8 h-7 w-64" />
              <div className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">{Array.from({ length: 6 }, (_, i) => <div key={i} className="flex items-center gap-3"><Skeleton className="h-5 w-5 shrink-0 rounded-full" /><Skeleton className="h-4 w-full" /></div>)}</div>
            </div>
            <Skeleton className="aspect-[4/5] w-full max-w-sm rounded-card lg:max-w-none" />
          </div>
        </Container>
      </Section>
      <Section className="border-t border-border bg-muted">
        <Container className="grid items-start gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-14">
          <div><Skeleton className="h-9 w-72 max-w-full" /><SkeletonLines lines={3} className="mt-4 max-w-[44ch]" /></div>
          <FormSk tabs fields={3} />
        </Container>
      </Section>
      <Section><Container><BrowseSkeleton cards={8} /></Container></Section>
    </Status>
  );
}

/** A professional's profile: identity, two stat tiles, the verification card, about; and the contact panel beside it. */
function ProSk() {
  return (
    <Status label="Loading this professional">
      <Container className="pb-28 pt-6 lg:pb-16 lg:pt-8">
        {crumbs}
        <div className="mt-6 grid gap-12 lg:grid-cols-[1fr_22rem]">
          <div className="min-w-0">
            <div className="grid gap-6 sm:grid-cols-[11rem_1fr] sm:items-center">
              <Skeleton className="aspect-square w-36 rounded-card sm:w-full" />
              <div className="space-y-3"><Skeleton className="h-10 w-3/4" /><Skeleton className="h-5 w-56" /><Skeleton className="h-5 w-72 max-w-full" /><div className="flex gap-2 pt-1"><Skeleton className="h-8 w-32 rounded-full" /><Skeleton className="h-11 w-28 rounded-lg" /></div></div>
            </div>
            <div className="mt-6 grid max-w-md grid-cols-2 gap-3">{[0, 1].map((i) => <div key={i} className="rounded-xl border border-border px-4 py-3"><Skeleton className="h-3.5 w-16" /><Skeleton className="mt-2 h-6 w-24" /></div>)}</div>
            <div className="mt-8 flex gap-6 border-b border-border pb-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-4 w-20" />)}</div>
            <div className="py-8">
              <Skeleton className="h-7 w-52" />
              <div className="mt-4 rounded-card border border-border bg-muted p-6"><div className="flex gap-4"><Skeleton className="h-8 w-8 shrink-0 rounded-full" /><SkeletonLines lines={2} className="flex-1" /></div><div className="mt-4 grid gap-2.5 sm:grid-cols-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-11 rounded-lg" />)}</div></div>
            </div>
            <div className="border-t border-border py-8"><Skeleton className="h-7 w-40" /><SkeletonLines lines={3} className="mt-4 max-w-[65ch]" /><div className="mt-6 grid gap-2.5 sm:grid-cols-2">{[0, 1].map((i) => <Skeleton key={i} className="h-5" />)}</div></div>
          </div>
          <aside className="hidden lg:block"><div className="rounded-card border border-border p-6"><Skeleton className="h-7 w-5/6" /><SkeletonLines lines={3} className="mt-3" /><Skeleton className="mt-5 h-7 w-44 rounded-full" /><Skeleton className="mt-5 h-12 w-full rounded-lg" /><Skeleton className="mt-2.5 h-12 w-full rounded-lg" /><div className="mt-5 space-y-3 border-t border-border pt-5">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-4 w-full" />)}</div></div></aside>
        </div>
      </Container>
    </Status>
  );
}

/** Request a quote: title, the form with its mode tabs, and the four "what you can count on" points. */
function QuoteSk() {
  return (
    <Status label="Loading the request form">
      <HeroSk />
      <Section className="!pt-10 md:!pt-14">
        <Container className="grid items-start gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-14">
          <FormSk tabs fields={5} />
          <div className="space-y-6"><Skeleton className="h-7 w-56" />{[0, 1, 2, 3].map((i) => <div key={i} className="flex gap-4"><Skeleton className="h-11 w-11 shrink-0 rounded-xl" /><div className="flex-1 space-y-2"><Skeleton className="h-5 w-48" /><Skeleton className="h-4 w-full" /></div></div>)}</div>
        </Container>
      </Section>
    </Status>
  );
}

/** Corporate: title and button, the six audiences, the five provisions, then the enquiry form. */
function CorporateSk() {
  return (
    <Status label="Loading corporate solutions">
      <HeroSk button />
      <Section>
        <Container>
          <Skeleton className="h-9 w-64" />
          <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <div key={i} className="flex gap-4"><Skeleton className="h-12 w-12 shrink-0 rounded-xl" /><div className="flex-1 space-y-2"><Skeleton className="h-5 w-44" /><SkeletonLines lines={2} /></div></div>)}</div>
        </Container>
      </Section>
      <Section className="border-y border-border bg-muted">
        <Container><Skeleton className="h-9 w-56" /><div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <div key={i} className="rounded-card border border-border bg-card p-6"><Skeleton className="h-7 w-7" /><Skeleton className="mt-4 h-5 w-40" /><SkeletonLines lines={3} className="mt-3" /></div>)}</div></Container>
      </Section>
    </Status>
  );
}

/** Become a pro: title, the three steps, then the application form beside its benefits. */
function JoinSk() {
  return (
    <Status label="Loading the application page">
      <HeroSk />
      <Section>
        <Container>
          <Skeleton className="h-9 w-56" />
          <div className="mt-10 grid gap-8 md:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="flex gap-4"><Skeleton className="h-12 w-12 shrink-0 rounded-xl" /><div className="flex-1 space-y-2"><Skeleton className="h-4 w-14" /><Skeleton className="h-5 w-32" /><SkeletonLines lines={2} /></div></div>)}</div>
        </Container>
      </Section>
      <Section className="border-t border-border bg-muted">
        <Container className="grid items-start gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
          <div><Skeleton className="h-9 w-32" /><div className="mt-6 space-y-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-5 w-full" />)}</div></div>
          <FormSk fields={5} area />
        </Container>
      </Section>
    </Status>
  );
}

/** Text pages (about, how it works, help, trust, contact, legal): a header and a few blocks of reading. */
function ContentSk() {
  return (
    <Status label="Loading">
      <HeroSk />
      <Section>
        <Container>
          <div className="max-w-3xl space-y-10">{[0, 1, 2].map((i) => <div key={i} className="flex gap-5"><Skeleton className="h-10 w-10 shrink-0 rounded-full" /><div className="flex-1 space-y-3"><Skeleton className="h-6 w-56" /><SkeletonLines lines={3} /></div></div>)}</div>
        </Container>
      </Section>
    </Status>
  );
}

export function SiteRouteSkeleton({ path: forced }: { path?: string } = {}) {
  const current = usePathname();
  const path = forced ?? current ?? "/";
  const seg = path.split("/").filter(Boolean);
  if (seg.length === 0) return <HomeSk />;
  if (seg[0] === "services") return seg.length === 2 ? <ServiceSk /> : <ServicesSk />;
  if (seg[0] === "professionals" && seg.length >= 2) return <ProSk />;
  if (seg[0] === "request-a-quote") return <QuoteSk />;
  if (seg[0] === "corporate") return <CorporateSk />;
  if (seg[0] === "become-a-professional") return <JoinSk />;
  return <ContentSk />;
}

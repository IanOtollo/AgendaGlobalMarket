import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { serviceDetail } from "@/content/services";
import { Breadcrumbs, Container, Section } from "@/components/ds/primitives";
import { BrowseView } from "@/components/site/browse-view";
import { CategoryRail } from "@/components/site/category-rail";
import { BrowseSkeleton } from "@/components/site/route-skeletons";
import { iconOf, tradeBySlug, tradesOf } from "@/lib/trades";
import { QuoteForm } from "@/components/site/quote-form";
import { ButtonLink } from "@/components/ds/button";
import { getPublicPros, getPublicSettings } from "@/server/public";
import { JsonLd, breadcrumbLd, serviceLd } from "@/lib/schema";

export const revalidate = 30; // rebuilt in the background at most this often, so traffic is served from cache
export function generateStaticParams() { return []; } // pages are built on the first visit, then cached and refreshed in the background
export const dynamicParams = true;

export async function generateMetadata({ params }: { params: { category: string } }): Promise<Metadata> {
  const c = tradeBySlug(tradesOf(await getPublicSettings()), params.category);
  if (!c) return {};
  const n = (await getPublicPros()).filter((p) => p.category === c.name).length;
  return {
    title: `${c.name} professionals in Nairobi`,
    description: `${n} ${c.name.toLowerCase()} ${n === 1 ? "professional" : "professionals"} in Nairobi. ${c.blurb} Compare experience and ratings, then book through one office.`,
    alternates: { canonical: `/services/${c.slug}` },
  };
}

export default async function CategoryPage({ params }: { params: { category: string } }) {
  const settings = await getPublicSettings();
  const c = tradeBySlug(tradesOf(settings), params.category);
  if (!c) notFound();
  const d = serviceDetail(c.name);
  const Icon = iconOf(c.icon);
  return (
    <>
      <JsonLd data={serviceLd(c.name, c.blurb, `/services/${c.slug}`)} />
      <JsonLd data={breadcrumbLd([{ label: "Home", href: "/" }, { label: "Services", href: "/services" }, { label: c.name, href: `/services/${c.slug}` }])} />
      {/* Full-width banner (as the reference): navy edge to edge, words at the left, photograph bleeding in from the right and fading into the navy */}
      <section className="on-dark relative isolate overflow-hidden bg-inverse text-inverse-foreground">
        <div className="relative h-56 sm:h-72 lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[60%]">
          {d?.image ? (
            <Image src={d.image} alt={`${d.title}: a One Agenda Global Market professional at work`} fill priority unoptimized sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover object-[50%_30%]" />
          ) : (
            <div className="flex h-full items-center justify-center"><Icon className="h-24 w-24 text-brand" strokeWidth={1.25} aria-hidden /></div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-inverse via-inverse/25 to-transparent lg:bg-gradient-to-r lg:from-inverse lg:from-5% lg:via-inverse/70 lg:via-30% lg:to-transparent lg:to-85%" />
        </div>
        <Container className="relative lg:flex lg:min-h-[26rem] lg:flex-col lg:justify-center lg:py-10">
          <div className="pb-10 lg:max-w-[46%] lg:pb-0">
            <div className="[&_*]:!text-inverse-foreground/75 [&_[aria-current=page]]:!text-inverse-foreground"><Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Services", href: "/services" }, { label: c.name }]} /></div>
            <p className="mt-6 text-small font-semibold uppercase tracking-widest text-brand">Service</p>
            <h1 className="mt-2 text-h1">{d?.title ?? `${c.name} professionals`}</h1>
            <p className="mt-3 max-w-[44ch] text-lg text-inverse-foreground/85">{c.blurb}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="#request" variant="accent" size="lg">Request a quote</ButtonLink>
              <ButtonLink href="#professionals" variant="secondary" size="lg" className="!border-inverse-foreground/60 !bg-transparent !text-inverse-foreground hover:!bg-inverse-foreground/15">Find a professional</ButtonLink>
            </div>
          </div>
        </Container>
      </section>
      <Section className="!pb-8 !pt-10">
        <Container>
          {d && (
            <div className="mt-10">
              <h2 className="text-h3">Our {c.name.toLowerCase()} solutions</h2>
              <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                {d.solutions.map((s) => (
                  <li key={s} className="flex items-start gap-3 text-[16px] leading-snug">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-on-accent"><Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden /></span>
                    {s}
                  </li>
                ))}
              </ul>
              {d.badges && <p className="mt-6 flex flex-wrap gap-2 text-sm font-medium">{d.badges.map((b) => <span key={b} className="rounded-full border border-border px-3 py-1">{b}</span>)}</p>}
            </div>
          )}
        </Container>
      </Section>
      <Section id="request" className="scroll-mt-20 border-t border-border bg-muted">
        <Container className="grid items-start gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-14">
          <div>
            <h2 className="text-h2">Request {c.name.toLowerCase()} service</h2>
            <p className="mt-4 max-w-[44ch] text-lg leading-relaxed text-muted-foreground">Describe the job and add photographs. The office quotes you and, once you agree, assigns a verified professional.</p>
          </div>
          <QuoteForm phone={settings.adminPhone} service={c.name} id="request-form" />
        </Container>
      </Section>
      <Section id="professionals" className="scroll-mt-20">
        <Container>
          <Suspense fallback={<BrowseSkeleton />}><BrowseView category={c.name} /></Suspense>
        </Container>
      </Section>
      <Section className="border-t border-border" aria-labelledby="other-h">
        <Container>
          <h2 id="other-h" className="text-h3">Other services</h2>
          <div className="mt-6"><CategoryRail /></div>
        </Container>
      </Section>
    </>
  );
}

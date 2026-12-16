import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { DIVISIONS, divisionBySlug } from "@/content/divisions";
import { Breadcrumbs, Container, Section } from "@/components/ds/primitives";
import { ButtonLink } from "@/components/ds/button";
import { QuoteForm } from "@/components/site/quote-form";
import { JsonLd, breadcrumbLd, serviceLd } from "@/lib/schema";
import { iconOf, tradesOf } from "@/lib/trades";
import { getPublicSettings } from "@/server/public";

export const revalidate = 30;
export const dynamicParams = false;
export function generateStaticParams() { return DIVISIONS.map((d) => ({ slug: d.slug })); }

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const d = divisionBySlug(params.slug);
  if (!d) return {};
  return { title: `${d.name} in Nairobi`, description: `${d.tagline} ${d.intro[0]}`, alternates: { canonical: `/divisions/${d.slug}` }, openGraph: { title: d.name, description: d.tagline, images: [d.image] } };
}

// One page per service division. The text is the client's own wording (src/content/divisions.ts).
export default async function DivisionPage({ params }: { params: { slug: string } }) {
  const d = divisionBySlug(params.slug);
  if (!d) notFound();
  const settings = await getPublicSettings();
  const trades = tradesOf(settings).filter((t) => d.trades.includes(t.name));
  const path = `/divisions/${d.slug}`;
  return (
    <>
      <JsonLd data={serviceLd(d.name, d.intro[0], path)} />
      <JsonLd data={breadcrumbLd([{ label: "Home", href: "/" }, { label: "Services", href: "/services" }, { label: d.name, href: path }])} />
      <Section className="!pb-10 !pt-8 md:!pt-12">
        <Container>
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Services", href: "/services" }, { label: d.name }]} />
          <div className="mt-6 grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14">
            <div>
              <p className="flex items-center gap-3 text-small font-semibold uppercase tracking-[0.16em] text-muted-foreground"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-base font-bold text-on-accent" aria-hidden>{d.letter}</span>Our services</p>
              <h1 className="mt-4 text-h1">{d.name}</h1>
              <p className="mt-3 text-xl font-semibold">{d.tagline}</p>
              <div className="mt-5 max-w-[60ch] space-y-3 text-lg leading-relaxed text-muted-foreground">{d.intro.map((t) => <p key={t}>{t}</p>)}</div>
              <div className="mt-7 flex flex-wrap gap-3">
                <ButtonLink href="#request" variant="accent" size="lg">Request a quote</ButtonLink>
                <ButtonLink href="/request-a-quote?mode=book" variant="primary" size="lg">Make a Booking</ButtonLink>
              </div>
            </div>
            <div className="relative aspect-[4/5] w-full max-w-sm justify-self-start overflow-hidden rounded-3xl border border-border bg-inverse lg:max-w-none lg:justify-self-end">
              <Image src={d.image} alt={`${d.name}: a One Agenda Global Markets professional at work`} fill priority sizes="(min-width: 1024px) 380px, 90vw" className="object-cover" />
            </div>
          </div>
        </Container>
      </Section>

      <Section className="border-t border-border !py-12 md:!py-16" aria-labelledby="inc-h">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div>
            <h2 id="inc-h" className="text-h2">{d.lead || "Our services include:"}</h2>
            <div className="mt-6 space-y-8">
              {d.groups.map((g) => (
                <div key={g.title ?? "all"}>
                  {g.title && <h3 className="text-h3">{g.title}</h3>}
                  <ul className="mt-4 grid gap-3">
                    {g.items.map((t) => (
                      <li key={t} className="flex items-start gap-3 text-[16px] leading-snug"><span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-on-accent"><Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden /></span>{t}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-8 max-w-[60ch] space-y-3 text-lg leading-relaxed">{d.closing.map((t) => <p key={t}>{t}</p>)}</div>
          </div>
          {trades.length > 0 && (
            <aside aria-label="Service pages in this division">
              <h2 className="text-h3">Pages in this division</h2>
              <ul className="mt-4 divide-y divide-border rounded-card border border-border">
                {trades.map((t) => {
                  const Icon = iconOf(t.icon);
                  return (
                    <li key={t.slug}><Link href={`/services/${t.slug}`} className="group flex items-center gap-4 p-4 hover:bg-muted"><Icon className="h-5 w-5 shrink-0" strokeWidth={1.5} aria-hidden /><span className="flex-1 font-semibold">{t.name}</span><ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden /></Link></li>
                  );
                })}
              </ul>
            </aside>
          )}
        </Container>
      </Section>

      <Section id="request" className="scroll-mt-20 border-t border-border bg-muted" aria-labelledby="req-h">
        <Container className="grid items-start gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-14">
          <div>
            <h2 id="req-h" className="text-h2">Request a Service</h2>
            <p className="mt-3 text-xl font-semibold">Professional Solutions Are Just One Call Away.</p>
            <p className="mt-4 max-w-[44ch] text-lg leading-relaxed text-muted-foreground">Tell us what you need, and our team will assist you with the appropriate service arrangements.</p>
          </div>
          <QuoteForm phone={settings.adminPhone} service={trades[0]?.name} id="request-form" />
        </Container>
      </Section>
    </>
  );
}

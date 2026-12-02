import type { Metadata } from "next";
import { Building, Building2, CalendarClock, ClipboardList, FileSignature, Hotel, Landmark, School, ShieldCheck, Sparkles, Store, Wrench } from "lucide-react";
import { Container, Section } from "@/components/ds/primitives";
import { CorporateForm } from "@/components/site/corporate-form";
import { PageHero } from "@/components/site/page-parts";
import { getPublicSettings } from "@/server/public";

export const metadata: Metadata = {
  title: "Corporate & Property Management Solutions",
  description: "Scheduled and preventive maintenance, annual service contracts, cleaning and specialised property care for apartment managers, embassies, corporate offices, hotels, commercial property owners and institutions.",
  alternates: { canonical: "/corporate" },
};
export const revalidate = 30;

const WHO = [
  [Building2, "Apartment managers", "Estates and blocks that need every repair and service coordinated."],
  [Landmark, "Embassies & diplomatic missions", "Discreet, dependable care for official premises and residences."],
  [Building, "Corporate offices", "Maintenance that keeps working floors running without interruption."],
  [Hotel, "Hotels", "Rooms, linen, grounds and pest control kept to standard."],
  [Store, "Commercial property owners", "One partner across your portfolio, not a different contractor for each fault."],
  [School, "Institutions", "Schools, clinics and other institutions with many spaces to look after."],
] as const;

const SERVICES = [
  [CalendarClock, "Scheduled maintenance", "Regular visits fixed in advance, so routine work never waits for something to break."],
  [ShieldCheck, "Preventive maintenance", "Inspections and servicing that find faults early, before they become costly repairs."],
  [FileSignature, "Annual service contracts", "A year of agreed cover for your properties, with the scope and visit schedule set out in writing."],
  [Sparkles, "Cleaning", "Deep cleaning and sanitation, carpets, curtains, upholstery and linen."],
  [Wrench, "Specialised property care", "Fumigation and pest control, electrical, plumbing, solar water, landscaping and more, under the same arrangement."],
] as const;

const HOW = [
  ["We learn your properties", "A conversation and, where needed, a site visit to understand what you manage and what it needs."],
  ["We propose an arrangement", "A written scope: what is covered, how often, and what it costs."],
  ["We coordinate everything", "One office schedules, assigns verified professionals and follows each job through."],
  ["You see the record", "Every visit is documented, so you can see what was done, by whom and when."],
] as const;

export default async function Page() {
  const { adminPhone, trades } = await getPublicSettings();
  return (
    <>
      <PageHero crumbs={[{ label: "Corporate & Property Management" }]} title="Corporate & Property Management Solutions" lead="One partner for every maintenance need across your properties, with the coordination, standards and accountability a professional portfolio requires.">
        <a href="#enquire" className="inline-flex min-h-12 items-center justify-center rounded-lg bg-brand px-6 text-base font-semibold text-on-accent transition hover:brightness-95">Discuss your properties</a>
      </PageHero>

      <Section aria-labelledby="who-h">
        <Container>
          <h2 id="who-h" className="text-h2">Who we work with</h2>
          <ul className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {WHO.map(([Icon, t, d]) => (
              <li key={t} className="flex gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Icon className="h-6 w-6" strokeWidth={1.5} aria-hidden /></span>
                <span><h3 className="text-lg font-semibold">{t}</h3><p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{d}</p></span>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section className="border-y border-border bg-muted" aria-labelledby="what-h">
        <Container>
          <h2 id="what-h" className="text-h2">What we provide</h2>
          <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map(([Icon, t, d]) => (
              <li key={t} className="rounded-card border border-border bg-card p-6">
                <Icon className="h-7 w-7" strokeWidth={1.5} aria-hidden />
                <h3 className="mt-4 text-lg font-semibold">{t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{d}</p>
              </li>
            ))}
            <li className="flex flex-col justify-between rounded-card bg-inverse p-6 text-inverse-foreground">
              <ClipboardList className="h-7 w-7 text-brand" strokeWidth={1.5} aria-hidden />
              <div><h3 className="mt-4 text-lg font-semibold">All {trades.length} services, one arrangement</h3><p className="mt-2 text-[15px] leading-relaxed text-inverse-foreground/75">Plumbing to pest control to moving and storage: covered by the same office and the same standards.</p></div>
            </li>
          </ul>
        </Container>
      </Section>

      <Section aria-labelledby="how-h">
        <Container>
          <h2 id="how-h" className="text-h2">How an arrangement works</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {HOW.map(([t, d], i) => (
              <li key={t}>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-base font-semibold text-on-accent" aria-hidden>{i + 1}</span>
                <h3 className="mt-4 text-lg font-semibold">{t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{d}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      <Section id="enquire" className="border-t border-border bg-muted" aria-labelledby="enq-h">
        <Container className="grid items-start gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
          <div>
            <h2 id="enq-h" className="text-h2">Discuss your properties</h2>
            <p className="mt-4 max-w-[48ch] text-lg leading-relaxed text-muted-foreground">Tell us what you manage and what you need. The office will contact you to understand the properties and propose an arrangement.</p>
          </div>
          <CorporateForm phone={adminPhone} />
        </Container>
      </Section>
    </>
  );
}

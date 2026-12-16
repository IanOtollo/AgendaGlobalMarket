import type { Metadata } from "next";
import { Container, Section } from "@/components/ds/primitives";
import { ContactCta, PageHero, Prose } from "@/components/site/page-parts";
import { BRAND } from "@/lib/config";
import { COPY, DIVISIONS } from "@/content/divisions";
import { SITE } from "@/lib/site";
import { getPublicSettings } from "@/server/public";

export const metadata: Metadata = { title: "About us", description: COPY.about.paragraphs[0], alternates: { canonical: "/about" } };
export const revalidate = 30; // rebuilt in the background at most this often, so traffic is served from cache

export default async function Page() {
  const { adminPhone } = await getPublicSettings();
  const l = SITE.legal;
  return (
    <>
      <PageHero crumbs={[{ label: "About us" }]} title={COPY.about.heading} lead={COPY.about.closing} />
      <Section>
        <Container>
          <Prose>
            {COPY.about.paragraphs.map((t) => <p key={t}>{t}</p>)}
            <h2>Our services</h2>
            <p>{COPY.servicesIntro}</p>
            <ul>{DIVISIONS.map((d) => <li key={d.slug}><a href={`/divisions/${d.slug}`}><strong>{d.name}</strong></a>: {d.tagline}</li>)}</ul>
            <h2>{COPY.why.heading}</h2>
            <p><strong>{COPY.why.tagline}</strong></p>
            {COPY.why.intro.map((t) => <p key={t}>{t}</p>)}
            {COPY.why.points.map(([t, d]) => <div key={t}><h3>{t}</h3><p>{d}</p></div>)}
            <h2>{COPY.who.heading}</h2>
            <p>{COPY.who.intro}</p>
            <p>{COPY.who.lead}</p>
            <ul>{COPY.who.items.map((t) => <li key={t}>{t}</li>)}</ul>
            <p>{COPY.who.closing}</p>
            <h2>{COPY.commitment.heading}</h2>
            <p><strong>{COPY.commitment.tagline}</strong></p>
            {COPY.commitment.paragraphs.map((t) => <p key={t}>{t}</p>)}
            {(l.entity || l.registrationNo || l.address) && (
              <>
                <h2>Company details</h2>
                <p>{[l.entity, l.registrationNo && `Registration no. ${l.registrationNo}`, l.address].filter(Boolean).join(" · ")}</p>
              </>
            )}
          </Prose>
        </Container>
      </Section>
      <ContactCta phone={adminPhone} title="Talk to the office" message="Hi, I'd like to know more about your services." />
    </>
  );
}

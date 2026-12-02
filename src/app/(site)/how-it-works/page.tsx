import type { Metadata } from "next";
import { Container, Section } from "@/components/ds/primitives";
import { ContactCta, PageHero } from "@/components/site/page-parts";
import { getPublicSettings } from "@/server/public";

export const metadata: Metadata = { title: "How it works", description: "Request a quotation or book a visit. The office confirms the price, assigns a verified professional and stays accountable from first request to finished job.", alternates: { canonical: "/how-it-works" } };
export const revalidate = 30; // rebuilt in the background at most this often, so traffic is served from cache

const STEPS = [
  { t: "Tell us what you need", d: "Choose a service, say where the job is, describe it and add photographs. You can request a quotation or book a visit for a day that suits you, on the website or on WhatsApp. You do not need an account." },
  { t: "We assess and quote", d: "The office reviews your request and photos, then agrees the price or estimate with you before any work starts. Nothing begins until you agree." },
  { t: "We assign a verified professional", d: "We choose a professional who has been vetted by the office, matched by trade, area and availability, and check they are free so they are never double-booked. You never need to negotiate with the professional directly." },
  { t: "The work is done and documented", d: "The professional arrives at the agreed time and records the service and any parts used. If the job needs more work than expected, you are told first and nothing extra goes ahead without your agreement." },
  { t: "You rate the job", d: "When the job is complete we send you a link to rate the professional. Only customers whose job was completed can leave a rating. If anything is not right, the office puts it right." },
];

export default async function Page() {
  const { adminPhone } = await getPublicSettings();
  return (
    <>
      <PageHero crumbs={[{ label: "How it works" }]} title="Managed from first request to finished job" lead="Five clear steps, one accountable office at every one of them." />
      <Section>
        <Container>
          <ol className="max-w-3xl divide-y divide-border border-y border-border">
            {STEPS.map((s, i) => (
              <li key={s.t} className="flex gap-5 py-7">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-inverse text-base font-semibold text-inverse-foreground" aria-hidden>{i + 1}</span>
                <div><h2 className="text-h3">{s.t}</h2><p className="mt-2 max-w-[60ch] text-base leading-relaxed text-muted-foreground">{s.d}</p></div>
              </li>
            ))}
          </ol>
        </Container>
      </Section>
      <ContactCta phone={adminPhone} />
    </>
  );
}

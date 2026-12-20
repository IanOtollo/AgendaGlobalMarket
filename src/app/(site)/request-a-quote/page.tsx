import type { Metadata } from "next";
import { BadgeCheck, ClipboardCheck, Handshake, Star } from "lucide-react";
import { BRAND } from "@/lib/config";
import { Container, Section } from "@/components/ds/primitives";
import { PageHero } from "@/components/site/page-parts";
import { QuoteForm } from "@/components/site/quote-form";
import { slugify } from "@/lib/slug";
import { tradesOf } from "@/lib/trades";
import { getPublicSettings } from "@/server/public";

export const metadata: Metadata = {
  title: "Request a quotation or book a visit",
  description: "Tell us the service, the location and the job, add photographs, and the office will send you a quotation or confirm a visit. A verified professional is assigned only after you agree.",
  alternates: { canonical: "/request-a-quote" },
};
export const revalidate = 30;

const PROMISES = [
  [ClipboardCheck, "Quoted before work starts", "The office sends you a price. Nothing begins until you agree to it."],
  [BadgeCheck, "Verified and registered professionals only", "We only send verified and registered professionals to your house and property. Our staff always carry their original ID and official employment badge and uniform."],
  [Handshake, "One partner, accountable", "You deal with the office, not with strangers. If something is wrong, we put it right."],
  [Star, "Rate the work", "When the job is done you can rate it. Only completed jobs can be rated."],
] as const;

export default async function Page({ searchParams }: { searchParams: { service?: string; mode?: string; area?: string } }) {
  const settings = await getPublicSettings();
  const wanted = searchParams.service ? tradesOf(settings).find((t) => t.slug === slugify(searchParams.service!))?.name : undefined;
  return (
    <>
      <PageHero crumbs={[{ label: "Request a quote" }]} title="Tell us what your property needs." lead="Choose the service, tell us where, describe the job and add photographs. The office quotes you, then assigns a verified professional." />
      <Section className="!pt-10 md:!pt-14">
        <Container className="grid items-start gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-14">
          <QuoteForm phone={settings.adminPhone} service={wanted} area={searchParams.area?.slice(0, 60)} mode={searchParams.mode === "book" ? "booking" : "quote"} />
          <aside aria-label="What happens next" className="lg:sticky lg:top-24">
            <h2 className="text-h3">What you can count on</h2>
            <ul className="mt-6 space-y-6">
              {PROMISES.map(([Icon, t, d]) => (
                <li key={t} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Icon className="h-5 w-5" aria-hidden /></span>
                  <span><span className="block text-base font-semibold">{t}</span><span className="mt-1 block text-[15px] leading-relaxed text-muted-foreground">{d}</span></span>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-[15px] text-muted-foreground">Prefer email? Write to <a href={`mailto:${BRAND.emails.services}`} className="font-semibold text-foreground underline underline-offset-4">{BRAND.emails.services}</a>.</p>
          </aside>
        </Container>
      </Section>
    </>
  );
}

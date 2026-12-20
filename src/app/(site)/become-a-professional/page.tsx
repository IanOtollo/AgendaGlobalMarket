import type { Metadata } from "next";
import { BadgeCheck, FileSearch, MessageCircle, UserCheck } from "lucide-react";
import { BRAND } from "@/lib/config";
import { Container, Highlight, Section } from "@/components/ds/primitives";
import { JoinForm } from "@/components/site/join-form";
import { PageHero } from "@/components/site/page-parts";
import { TrackedLink } from "@/components/site/tracked-link";
import { waUrl } from "@/lib/contact";
import { getPublicSettings } from "@/server/public";

export const metadata: Metadata = { title: "Become a professional", description: "Apply to join the One Agenda Global Market network. Every professional is vetted and verified by the office before being listed.", alternates: { canonical: "/become-a-pro" } };
export const revalidate = 30; // rebuilt in the background at most this often, so traffic is served from cache

const STEPS = [
  [UserCheck, "Apply", "Tell us your trade, experience, qualifications and where you are based."],
  [FileSearch, "We vet you", "The office checks your identity, qualifications and references."],
  [BadgeCheck, "You are verified", "Only then does your profile appear on the website, showing what was verified."],
] as const;

export default async function Page() {
  const { adminPhone } = await getPublicSettings();
  const apply = waUrl(adminPhone, "Hi, I would like to apply as a professional.");
  return (
    <>
      <PageHero crumbs={[{ label: "Become a professional" }]} title={<>Work with <Highlight>One Agenda Global Market</Highlight></>} lead="Are you a skilled tradesperson? Join a managed network: the office brings you the jobs and handles scheduling, and customers trust you because you have been verified." />
      <Section aria-labelledby="steps-h">
        <Container>
          <h2 id="steps-h" className="text-h2">How joining works</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {STEPS.map(([Icon, t, d], i) => (
              <li key={t} className="flex gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Icon className="h-6 w-6" strokeWidth={1.5} aria-hidden /></span>
                <span><span className="text-small font-semibold text-muted-foreground">Step {i + 1}</span><h3 className="text-lg font-semibold">{t}</h3><p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{d}</p></span>
              </li>
            ))}
          </ol>
        </Container>
      </Section>
      <Section className="border-t border-border bg-muted" aria-labelledby="apply-h">
        <Container className="grid items-start gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
          <div>
            <h2 id="apply-h" className="text-h2">Apply</h2>
            <ul className="mt-6 space-y-4 text-base">
              {["Jobs booked for you through one office, so you do not chase customers", "Scheduling handled so your days never clash", "A public profile with your qualifications, experience and ratings", "Customers contact the office, so your personal number stays private"].map((t) => (
                <li key={t} className="flex gap-3"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" aria-hidden />{t}</li>
              ))}
            </ul>
            <p className="mt-6 text-[15px] text-muted-foreground">Questions about applying? Email <a href={`mailto:${BRAND.emails.administration}`} className="font-semibold text-foreground underline underline-offset-4">{BRAND.emails.administration}</a>.</p>
            {apply && <div className="mt-8"><TrackedLink event="pro_apply_clicked" href={apply} external variant="secondary" size="lg"><MessageCircle className="h-5 w-5" aria-hidden /> Prefer WhatsApp?</TrackedLink></div>}
          </div>
          <JoinForm />
        </Container>
      </Section>
    </>
  );
}

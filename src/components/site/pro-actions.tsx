"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Check, Link2, MessageCircle, Phone, Share2 } from "lucide-react";
import { categorySlug, iconOf, relatedOf } from "@/lib/trades";
import { track } from "@/lib/analytics";
import { digits } from "@/lib/utils";
import { Button, ButtonLink } from "@/components/ds/button";
import { Pill } from "@/components/ds/primitives";
import { useLocation, useSiteData, useTrades } from "./providers";
import type { PublicPro } from "@/lib/types";

/** Records the view for analytics. Renders nothing. */
export function ProViewTracker({ pro }: { pro: PublicPro }) {
  useEffect(() => { track("pro_viewed", { slug: pro.slug, trade: pro.category }); }, [pro.slug, pro.category]);
  return null;
}

export function ShareButton({ title, path }: { title: string; path: string }) {
  const [copied, setCopied] = useState(false);
  // The server cannot know whether this browser can share, so the icon is chosen after the page loads (choosing it during the first
  // render made the server and browser disagree, which React reports as a hydration error).
  const [canShare, setCanShare] = useState(false);
  useEffect(() => { setCanShare("share" in navigator); }, []);
  const share = async () => {
    const url = `${window.location.origin}${path}`;
    if (navigator.share) { try { await navigator.share({ title, url }); return; } catch { /* cancelled: fall through to copy */ } }
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  };
  return (
    <Button variant="secondary" onClick={share} aria-live="polite">
      {copied ? <><Check className="h-4 w-4" aria-hidden /> Link copied</> : <>{canShare ? <Share2 className="h-4 w-4" aria-hidden /> : <Link2 className="h-4 w-4" aria-hidden />} Share</>}
    </Button>
  );
}

/** "Serves your area" when the visitor's saved position is inside the professional's service radius. */
export function ServesYou({ pro }: { pro: PublicPro }) {
  const loc = useLocation();
  if (!loc.hasLocation || !loc.coords || pro.serviceRadiusKm == null) return null;
  const R = 6371, rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(pro.lat - loc.coords.lat), dLng = rad(pro.lng - loc.coords.lng);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(loc.coords.lat)) * Math.cos(rad(pro.lat)) * Math.sin(dLng / 2) ** 2;
  const km = 2 * R * Math.asin(Math.sqrt(a));
  return km <= pro.serviceRadiusKm ? <Pill tone="success"><Check className="h-3.5 w-3.5" aria-hidden /> Serves your area</Pill> : <Pill>About {Math.round(km)} km from you</Pill>;
}

/**
 * How a customer reaches the office about THIS professional. There is one office number for everyone, so the two actions are:
 * WhatsApp the office about this professional (the message names them), or call the office. The professional's own number is never
 * shown. A written quotation request sits underneath, and stands in as the main action while no office number is set (Settings).
 * Sticky beside the page on desktop, a fixed bar on phones.
 */
export function ContactPanel({ pro, phone }: { pro: PublicPro; phone: string }) {
  const { settings } = useSiteData();
  const tel = settings.adminPhone || phone;
  const first = pro.name.split(" ")[0];
  const quote = `/request-a-quote?service=${categorySlug(pro.category)}`;
  // The message names this professional, so the office knows exactly who the customer is asking about.
  const draft = encodeURIComponent(`Hi, I'd like to book ${pro.name} (${pro.category}, ref ${pro.ref}) in ${pro.area}.`);
  // Both actions always show. With no office number set yet, WhatsApp still opens with the draft (the person picks the contact) and
  // Call stays inactive until the number is added in Settings.
  const wa = tel ? `https://wa.me/${digits(tel)}?text=${draft}` : `https://wa.me/?text=${draft}`;
  const callBtn = "min-h-12 w-full rounded-lg border border-border-strong bg-card px-6 text-base font-semibold opacity-50";
  const sent = (channel: string) => track("booking_requested", { slug: pro.slug, channel });

  return (
    <>
      <aside className="hidden lg:block" aria-label={`Contact the office about ${pro.name}`}>
        <div className="sticky top-24 rounded-card border border-border bg-card p-6 shadow-hover">
          <h2 className="text-h3">Book {first} through the office</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">One number for everyone. Tell the office you want {first}; they confirm the time and the price before any work starts.</p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {pro.availability === "today" && <Pill tone="success"><span className="h-2 w-2 rounded-full bg-success" aria-hidden />{first} is available today</Pill>}
            {pro.availability === "week" && <Pill>{first} is available this week</Pill>}
            {pro.availability === "booked" && <Pill tone="warning">{first} is fully booked</Pill>}
          </div>
          <div className="mt-5 space-y-2.5">
            <ButtonLink href={wa} external variant="accent" size="lg" block onClick={() => sent("whatsapp")}><MessageCircle className="h-5 w-5" aria-hidden /> WhatsApp about {first}</ButtonLink>
            {tel
              ? <ButtonLink href={`tel:${tel}`} variant="secondary" size="lg" block onClick={() => sent("call")}><Phone className="h-5 w-5" aria-hidden /> Call {tel}</ButtonLink>
              : <button type="button" disabled aria-disabled className={`${callBtn} inline-flex items-center justify-center gap-2`}><Phone className="h-5 w-5" aria-hidden /> Call the office</button>}
          </div>
          <ul className="mt-5 space-y-2.5 border-t border-border pt-5 text-[15px]">
            {["Price confirmed by the office before work starts", "One office coordinates the whole job", "Only verified professionals are sent"].map((t) => (
              <li key={t} className="flex gap-2.5"><BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-verified" aria-hidden />{t}</li>
            ))}
          </ul>
          <p className="mt-4 border-t border-border pt-4 text-[15px] text-muted-foreground">
            Prefer to write it down?{" "}
            <Link href={quote} onClick={() => track("booking_started", { slug: pro.slug, from: "profile_quote" })} className="font-semibold text-foreground underline underline-offset-4">Request a quote</Link>
            , with photos, in two minutes.
          </p>
        </div>
      </aside>

      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-border bg-card px-4 py-3 shadow-hover lg:hidden">
        <ButtonLink href={wa} external variant="accent" className="min-w-0 flex-1" onClick={() => sent("whatsapp-bar")}><MessageCircle className="h-5 w-5 shrink-0" aria-hidden /><span className="truncate">WhatsApp about {first}</span></ButtonLink>
        {tel
          ? <ButtonLink href={`tel:${tel}`} variant="secondary" aria-label={`Call the office about ${first}`} onClick={() => sent("call-bar")}><Phone className="h-5 w-5" aria-hidden /></ButtonLink>
          : <button type="button" disabled aria-disabled aria-label="Call the office (number coming soon)" className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border-strong bg-card px-5 opacity-50"><Phone className="h-5 w-5" aria-hidden /></button>}
      </div>
    </>
  );
}

/** Other services often needed alongside this one: plain links to the service pages (never a list of more people to compare). */
export function RelatedServices({ pro }: { pro: PublicPro }) {
  const trades = useTrades();
  const names = relatedOf(pro.category, trades);
  const items = names.map((n) => trades.find((t) => t.name === n)).filter((t): t is NonNullable<typeof t> => !!t);
  if (!items.length) return null;
  return (
    <section aria-labelledby="related" className="mt-14 border-t border-border pt-10">
      <h2 id="related" className="text-h3">Often needed alongside {pro.category.toLowerCase()}</h2>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {items.map((t) => {
          const Icon = iconOf(t.icon);
          return (
            <li key={t.slug}>
              <Link href={`/services/${t.slug}`} className="group flex items-center gap-4 rounded-card border border-border bg-card p-4 transition hover:border-border-strong hover:shadow-hover">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden /></span>
                <span className="min-w-0 flex-1"><span className="block font-semibold">{t.name}</span><span className="block truncate text-small text-muted-foreground">{t.blurb}</span></span>
                <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
